export type Profile = {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Topic = {
  id: string;
  title: string;
  content: string;
  author_id: string;
  created_at: string;
  click_count: number;
  remix_count: number;
  author?: Profile;
};

export type Remix = {
  id: string;
  topic_id: string;
  author_id: string;
  remix_type: string;
  content: string;
  created_at: string;
  click_count: number;
  author?: Profile;
};

export type ClickTargetType = 'topic' | 'remix';

export type Click = {
  id: string;
  user_id: string;
  target_id: string;
  target_type: ClickTargetType;
  created_at: string;
};

export const REMIX_TYPES = [
  'Gen Z',
  'Professional',
  'Academic',
  'Conservative interpretation',
  'Progressive interpretation',
  'Nigerian perspective',
  'Japanese perspective',
  'Millennial',
  'Satirical',
  'ELI5 (Explain Like I\'m 5)',
] as const;

export type RemixType = (typeof REMIX_TYPES)[number];

export type RemixPreferences = {
  typeWeights: Record<string, number>;
  totalRemixes: number;
  avgContentLength: number;
  dominantType: string | null;
  topicPatterns: string[];
};

export type RemixInteraction = {
  id: string;
  user_id: string;
  remix_type: string;
  topic_id: string;
  generated: boolean;
  published: boolean;
  edit_distance: number;
  created_at: string;
};
