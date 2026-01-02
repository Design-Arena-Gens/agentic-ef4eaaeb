import { NextRequest, NextResponse } from 'next/server';
import { generateViralTopic, generateVideoContent, generateVideoFile } from '@/lib/video-generator';
import { getOAuth2Client, uploadVideo } from '@/lib/youtube';
import { saveUpload, updateUploadStatus } from '@/lib/storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customTopic = body.topic;

    // Generate upload ID
    const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Step 1: Generate or use custom topic
    const topic = customTopic || await generateViralTopic();

    // Create initial upload record
    saveUpload({
      id: uploadId,
      title: topic,
      description: 'Generating content...',
      status: 'generating',
      timestamp: new Date().toISOString(),
    });

    // Step 2: Generate video content
    const content = await generateVideoContent(topic);

    // Update with generated content
    updateUploadStatus(uploadId, 'generating', {
      title: content.title,
      description: content.description,
    });

    // Step 3: Generate video file (placeholder for demo)
    const videoBuffer = await generateVideoFile(content);

    // Step 4: Upload to YouTube
    updateUploadStatus(uploadId, 'uploading');

    try {
      const youtubeConfig = {
        clientId: process.env.YOUTUBE_CLIENT_ID || '',
        clientSecret: process.env.YOUTUBE_CLIENT_SECRET || '',
        refreshToken: process.env.YOUTUBE_REFRESH_TOKEN || '',
      };

      // Check if YouTube credentials are configured
      if (!youtubeConfig.clientId || !youtubeConfig.clientSecret || !youtubeConfig.refreshToken) {
        throw new Error('YouTube credentials not configured');
      }

      const auth = await getOAuth2Client(youtubeConfig);

      const videoId = await uploadVideo(auth, videoBuffer, {
        title: content.title,
        description: content.description,
        tags: content.tags,
      });

      // Mark as completed
      updateUploadStatus(uploadId, 'completed', {
        videoId,
      });

      return NextResponse.json({
        success: true,
        uploadId,
        title: content.title,
        videoId,
      });
    } catch (uploadError: any) {
      // If YouTube upload fails (likely due to missing credentials in demo)
      updateUploadStatus(uploadId, 'failed', {
        error: `Upload failed: ${uploadError.message}. Note: YouTube API credentials required.`,
      });

      return NextResponse.json({
        success: false,
        uploadId,
        title: content.title,
        error: 'Video generated but YouTube credentials not configured. Add YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, and YOUTUBE_REFRESH_TOKEN to environment variables.',
      }, { status: 200 }); // Return 200 to show in UI
    }
  } catch (error: any) {
    console.error('Video generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate video' },
      { status: 500 }
    );
  }
}
