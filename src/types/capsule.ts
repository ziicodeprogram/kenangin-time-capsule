export type ThemeIdType =
  | "EDITORIAL"
  | "SCRAPBOOK"
  | "VINYL"
  | "SWISS_Y2K"
  | "PASTEL_GLASS";

export type AudioSourceTypeValue = "NONE" | "UPLOAD" | "SPOTIFY" | "YOUTUBE";

export interface CapsulePublicData {
  id: string;
  subdomain: string;
  themeId: ThemeIdType;
  colorPalette: string;
  occasion: string;
  title: string;
  subtitle: string | null;
  eventDate: string | null;
  location: string | null;
  coverUrl: string | null;
  letterHeading: string | null;
  letterBody: string | null;
  letterSender: string | null;
  audioSourceType: AudioSourceTypeValue;
  audioUrl: string | null;
  audioTitle: string | null;
  audioArtist: string | null;
  showGuestbook: boolean;
  mediaItems: Array<{
    id: string;
    imageUrl: string;
    caption: string | null;
    dateLabel: string | null;
    storyBehind: string | null;
  }>;
  wishes: Array<{
    id: string;
    senderName: string;
    message: string;
    createdAt: string;
  }>;
}
