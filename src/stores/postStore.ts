import {makeAutoObservable, runInAction} from 'mobx';
import {t} from '@/i18n';
import {
  getPost,
  getFriendPost,
  getPostsFeed,
  getReaction,
  patchReaction,
} from '@/apis';
import {Post, PostsResponse, ReactionStat} from '@/types/postTypes';
import {FeedResponse} from '@/types/feedTypes';

// 응답 데이터의 타입 정의
class PostStore {
  posts: Post[] = [];
  next: string | null = null;
  previous: string | null = null;
  isLoading: boolean = false;
  isLoadingMore: boolean = false;
  error: string | null = null;
  reactionStat: ReactionStat | null = null;

  // 24시간 롤링 피드 (사람별 그룹핑)
  feed: FeedResponse | null = null;
  isFeedLoading: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  // 24시간 롤링 피드 조회 (호출 시점 기준 지난 24시간)
  async fetchFeed() {
    this.isFeedLoading = true;
    this.error = null;

    try {
      const response = await getPostsFeed();

      runInAction(() => {
        this.feed = response;
        this.isFeedLoading = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = t('피드를 불러오는 중 오류가 발생했습니다.');
        this.isFeedLoading = false;
      });
    }
  }

  async fetchMyPosts(tab: string) {
    this.isLoading = true;
    this.error = null;

    try {
      const response = await getPost(tab);

      runInAction(() => {
        this.posts = response.results || [];
        this.error = null;
        this.isLoading = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = t('데이터를 불러오는 중 오류가 발생했습니다.');
        this.isLoading = false;
        this.posts = [];
      });
    }
  }

  // 친구 데이터를 불러오는 함수
  async fetchFriendPosts(userId: number) {
    this.isLoading = true;
    this.error = null;
    try {
      const response = await getFriendPost(userId);

      runInAction(() => {
        const {results, next, previous}: PostsResponse = response;
        this.posts = results;
        this.next = next;
        this.previous = previous;
        this.isLoading = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = t('데이터를 불러오는 중 오류가 발생했습니다.');
        this.isLoading = false;
        this.posts = [];
      });
    }
  }

  // 각 타입별 무한스크롤 함수들도 추가 가능
  async fetchMoreMyPosts(tab: string) {
    if (!this.next || this.isLoadingMore) {
      return;
    }

    this.isLoadingMore = true;
    this.error = null;

    try {
      const response = await getPost(tab, this.next);

      runInAction(() => {
        const {results, next, previous}: PostsResponse = response;
        this.posts = [...this.posts, ...results];
        this.next = next;
        this.previous = previous;
        this.isLoadingMore = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = t('추가 데이터를 불러오는 중 오류가 발생했습니다.');
        this.isLoadingMore = false;
      });
    }
  }

  async fetchMoreFriendPosts(userId: number) {
    if (!this.next || this.isLoadingMore) {
      return;
    }

    this.isLoadingMore = true;
    this.error = null;

    try {
      const response = await getFriendPost(userId, this.next);

      runInAction(() => {
        const {results, next, previous}: PostsResponse = response;
        this.posts = [...this.posts, ...results];
        this.next = next;
        this.previous = previous;
        this.isLoadingMore = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = t('추가 데이터를 불러오는 중 오류가 발생했습니다.');
        this.isLoadingMore = false;
      });
    }
  }

  // 포스트 목록 초기화
  clearPosts() {
    this.posts = [];
    this.next = null;
    this.previous = null;
  }

  // 리액션 목록
  async fetchReactionStat(postId: number) {
    try {
      const response = await getReaction(postId);
      runInAction(() => {
        this.reactionStat = response;
      });
    } catch (error) {
      runInAction(() => {
        this.error = t('데이터를 불러오는 중 오류가 발생했습니다.');
      });
    }
  }

  // 리액션 단일 변경
  async updateReaction(postId: number, iconType: number) {
    try {
      const response = await patchReaction(postId, iconType);

      runInAction(() => {
        this.reactionStat = response;
        const post = this.posts.find(p => p.id === postId);
        if (post) {
          post.hasReactions = response.hasReactions;
        }
        // 피드 게시물도 함께 동기화 (피드 게시물은 this.posts에 없음)
        const feedPost = this.feed?.members
          .flatMap(m => m.posts)
          .find(p => p.id === postId);
        if (feedPost) {
          feedPost.hasReactions = response.hasReactions;
        }
      });
    } catch (error) {
      runInAction(() => {
        this.error = t('데이터를 불러오는 중 오류가 발생했습니다.');
      });
    }
  }
}

const postStore = new PostStore();
export default postStore;
