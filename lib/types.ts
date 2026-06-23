export type EventType = "eventos" | "ensaios";
export type EventStatus = "published" | "coming_soon";
export type UserRole = "admin" | "user";
export type UserAccountStatus = "pending" | "active" | "blocked";
export type PhotoSearchMode = "event" | "tags" | "cosplayer";
export type CosplayerBulkMode = "skip" | "add" | "replace" | "remove";
export type TagsBulkMode = "skip" | "add" | "replace" | "remove";
export type PhotoEditPreset = "grupo" | "dash";
export type BulkEditPreset = PhotoEditPreset;

export type Event = {
  id: string;
  name: string;
  cover_image: string | null;
  type: EventType;
  status: EventStatus;
  event_date: string | null;
  created_at: string;
  photo_count?: number;
};

export type Photo = {
  id: string;
  url: string;
  preview_url: string | null;
  thumbnail_key?: string | null;
  title: string;
  event_id: string | null;
  tags: string[];
  cosplayer: string;
  width: number | null;
  height: number | null;
  file_size_bytes: number | null;
  views: number;
  downloads: number;
  vitrine_pinned: boolean;
  vitrine_order: number | null;
  vitrine_hidden: boolean;
  vitrine_included: boolean;
  album_order: number | null;
  created_at: string;
  events?: Pick<Event, "id" | "name" | "type" | "status"> | null;
};

export type PhotoSelectionItem = Pick<
  Photo,
  "id" | "title" | "url" | "preview_url" | "file_size_bytes" | "width" | "height" | "cosplayer" | "tags"
>;

export type Profile = {
  id: string;
  email: string;
  role: UserRole;
  display_name: string | null;
  status: UserAccountStatus;
  created_at: string;
  last_seen_at?: string | null;
  last_sign_out_at?: string | null;
  linked_cosplayer_slug?: string | null;
  profile_theme_id?: string | null;
  avatar_photo_id?: string | null;
  avatar_image_url?: string | null;
  avatar_crop_x?: number | null;
  avatar_crop_y?: number | null;
  avatar_crop_zoom?: number | null;
  is_site_owner?: boolean;
};

export type PublicUserProfile = Pick<
  Profile,
  "id" | "display_name" | "created_at" | "linked_cosplayer_slug" | "profile_theme_id" | "is_site_owner"
> & {
  avatar_photo_id?: string | null;
  avatar_image_url?: string | null;
  avatar_crop_x?: number | null;
  avatar_crop_y?: number | null;
  avatar_crop_zoom?: number | null;
};

export type Favorite = {
  id: string;
  user_id: string;
  photo_id: string;
  created_at: string;
};

export type FavoriteWithPhoto = Favorite & {
  photos: Pick<Photo, "id" | "url" | "preview_url" | "title" | "cosplayer" | "width" | "height"> | null;
};

export type AdminUserRow = Profile & {
  favorite_count: number;
  last_sign_in_at?: string | null;
  is_online?: boolean;
};

export type PhotoFilters = {
  eventId?: string;
  tags?: string[];
  query?: string;
  type?: EventType;
  cosplayer?: string;
  cosplayerSlug?: string;
  includeUnpublished?: boolean;
  vitrineOnly?: boolean;
  limit?: number;
  offset?: number;
};

export type PhotoAnalyticsSummary = {
  totalViews: number;
  totalDownloads: number;
  topPhotos: Pick<Photo, "id" | "preview_url" | "url" | "views" | "downloads" | "cosplayer" | "tags">[];
};

export type SiteDailyView = {
  day: string;
  views: number;
};

export type VitrinePhotoUpdate = {
  vitrine_pinned?: boolean;
  vitrine_order?: number | null;
  vitrine_hidden?: boolean;
  vitrine_included?: boolean;
};

export type UploadPhotoInput = {
  file: File;
  title: string;
  eventId?: string;
  tags: string[];
};

export type TagStat = {
  tag: string;
  count: number;
};

export type CosplayerGroup = {
  cosplayer: string;
  slug: string;
  photo_count: number;
  cover_url: string | null;
};

export type CosplayerProfile = {
  slug: string;
  display_name: string;
  external_url: string | null;
  updated_at: string;
};

export type PhotoMetadataUpdate = {
  cosplayer?: string;
  tags?: string[];
};

export type BulkPhotoMetadataUpdate = {
  photoIds: string[];
  preset?: BulkEditPreset | null;
  cosplayerMode?: CosplayerBulkMode;
  cosplayer?: string;
  tagsMode?: TagsBulkMode;
  tags?: string[];
};

export type DownloadNotification = {
  id: string;
  photo_id: string;
  photo_title: string;
  preview_url: string | null;
  created_at: string;
  read_at: string | null;
};

export type SiteVisitNotification = {
  id: string;
  page_path: string;
  created_at: string;
  read_at: string | null;
};

export type AdminNotificationItem =
  | ({ kind: "download" } & DownloadNotification)
  | ({ kind: "site_visit" } & SiteVisitNotification);

