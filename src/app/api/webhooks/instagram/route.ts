import { NextResponse } from 'next/server';
import { db } from '@/firebase/config';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import axios from 'axios';

const VERIFY_TOKEN = process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN || 'instatools_verify_token';

// Handle webhook verification from Meta
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WEBHOOK_VERIFIED');
    return new NextResponse(challenge, { status: 200 });
  } else {
    return new NextResponse('Forbidden', { status: 403 });
  }
}

// Handle incoming webhook events (comments)
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.object !== 'instagram') {
      return new NextResponse('Not Found', { status: 404 });
    }

    // Process all entries
    for (const entry of body.entry) {
      for (const change of entry.changes) {
        // We only care about new comments
        if (change.field === 'comments' && change.value) {
          const commentText = change.value.text?.toLowerCase() || '';
          const commenterId = change.value.from?.id;
          const mediaId = change.value.media?.id;
          // Account ID receiving the comment
          const igAccountId = entry.id;

          await processCommentEvent(igAccountId, commenterId, commentText, mediaId);
        }
      }
    }

    return new NextResponse('EVENT_RECEIVED', { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

async function processCommentEvent(igAccountId: string, commenterId: string, commentText: string, mediaId: string) {
  // Use mediaId if necessary for logging or other logic
  console.log('Received comment on media: ', mediaId);
  try {
    // 1. Find user by igAccountId in our DB
    const accountQ = query(collection(db, 'instagram_accounts'), where('accountId', '==', igAccountId));
    const accountSnap = await getDocs(accountQ);

    if (accountSnap.empty) return;

    const accountData = accountSnap.docs[0].data();
    const userId = accountData.userId;
    const accessToken = accountData.accessToken;

    // 2. Fetch active automations for this user
    const autoQ = query(collection(db, 'automations'), where('userId', '==', userId), where('isActive', '==', true));
    const autoSnap = await getDocs(autoQ);

    if (autoSnap.empty) return;

    // 3. Match keyword
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const automations = autoSnap.docs.map(d => ({ id: d.id, ...d.data() as any }));
    const matchedAutomation = automations.find(a => commentText.includes(a.keyword));

    if (!matchedAutomation) return;

    let messageToSend = matchedAutomation.replyMessage;
    let isFollower = true; // default to true if not gated
    let type = 'standard';
    let convertedToFollower = false;

    // 4. Follower Gate Check
    if (matchedAutomation.followerGated) {
      type = 'follow_gated';
      // Call Instagram Graph API to check if commenter follows the business
      try {
        const profileRes = await axios.get(
          `https://graph.instagram.com/v20.0/${commenterId}?fields=is_user_follow_business&access_token=${accessToken}`
        );
        isFollower = profileRes.data.is_user_follow_business === true;
      } catch (err) {
        console.error('Failed to fetch user profile for follower check', err);
        // Fallback: If we can't check, assume they need to follow to be safe, or just send the link.
        // We'll enforce the gate as conservative.
        isFollower = false;
      }

      if (!isFollower) {
        messageToSend = matchedAutomation.nonFollowerMessage;
      } else {
        convertedToFollower = true; // They passed the gate
      }
    }

    // 5. Send DM via Instagram Graph API
    await sendDM(igAccountId, commenterId, messageToSend, accessToken);

    // 6. Log event in Firestore
    await addDoc(collection(db, 'message_logs'), {
      userId,
      automationId: matchedAutomation.id,
      igAccountId,
      commenterId,
      commentText,
      messageSent: messageToSend,
      status: 'success',
      type,
      isFollower,
      convertedToFollower,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Failed to process comment event:', error);
  }
}

async function sendDM(igAccountId: string, recipientId: string, message: string, accessToken: string) {
  // Use Instagram Graph API to send message
  const url = `https://graph.instagram.com/v20.0/${igAccountId}/messages`;

  await axios.post(url, {
    recipient: { id: recipientId },
    message: { text: message }
  }, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  });
}
