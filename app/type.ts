export interface Comment {
  id: string;
  userName: string;
  text: string;
}

export interface Post {
  id: string;
  userName: string;
  userImage: string;
  content: string;
  image?: string;
  likes: number;
  comments: Comment[];
  timestamp: number;
}

export interface Story {
  id: string;
  image: string;
  isHighlight: boolean;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  bio: string;
  profilePic: string;
  coverPic: string;
  followers: number;
  following: number;
}