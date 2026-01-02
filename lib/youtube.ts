import { google } from 'googleapis';

const youtube = google.youtube('v3');

export interface YouTubeConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}

export async function getOAuth2Client(config: YouTubeConfig) {
  const oauth2Client = new google.auth.OAuth2(
    config.clientId,
    config.clientSecret,
    'https://developers.google.com/oauthplayground'
  );

  oauth2Client.setCredentials({
    refresh_token: config.refreshToken,
  });

  return oauth2Client;
}

export interface VideoMetadata {
  title: string;
  description: string;
  tags: string[];
  categoryId?: string;
}

export async function uploadVideo(
  auth: any,
  videoBuffer: Buffer,
  metadata: VideoMetadata
): Promise<string> {
  try {
    const response = await youtube.videos.insert({
      auth,
      part: ['snippet', 'status'],
      requestBody: {
        snippet: {
          title: metadata.title,
          description: metadata.description,
          tags: metadata.tags,
          categoryId: metadata.categoryId || '22', // People & Blogs
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false,
        },
      },
      media: {
        body: Buffer.from(videoBuffer),
      },
    });

    return response.data.id || '';
  } catch (error) {
    console.error('YouTube upload error:', error);
    throw error;
  }
}

export async function getChannelInfo(auth: any) {
  try {
    const response = await youtube.channels.list({
      auth,
      part: ['snippet', 'statistics'],
      mine: true,
    });

    return response.data.items?.[0];
  } catch (error) {
    console.error('Error fetching channel info:', error);
    throw error;
  }
}
