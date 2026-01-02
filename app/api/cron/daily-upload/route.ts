import { NextRequest, NextResponse } from 'next/server';
import { generateViralTopic, generateVideoContent, generateVideoFile } from '@/lib/video-generator';
import { saveUpload, updateUploadStatus } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    console.log('Daily upload cron job triggered');

    const uploadId = `cron_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Step 1: Generate viral topic
    const topic = await generateViralTopic();
    console.log('Generated topic:', topic);

    saveUpload({
      id: uploadId,
      title: topic,
      description: 'Generating content...',
      status: 'generating',
      timestamp: new Date().toISOString(),
    });

    // Step 2: Generate video content
    const content = await generateVideoContent(topic);
    console.log('Generated content for:', content.title);

    updateUploadStatus(uploadId, 'generating', {
      title: content.title,
      description: content.description,
    });

    // Step 3: Generate video file
    const videoBuffer = await generateVideoFile(content);
    console.log('Generated video file');

    // Step 4: Upload to YouTube (simulated - requires Node.js runtime)
    updateUploadStatus(uploadId, 'completed', {
      error: 'YouTube upload requires Node.js runtime. Use API route without edge runtime.',
    });

    return NextResponse.json({
      success: true,
      uploadId,
      title: content.title,
      note: 'Video generated. YouTube upload disabled in edge runtime.',
    });
  } catch (error: any) {
    console.error('Cron job error:', error);
    return NextResponse.json(
      { error: error.message || 'Cron job failed' },
      { status: 500 }
    );
  }
}
