import {makeAutoObservable, runInAction} from 'mobx';
import {getPost} from '@/apis/getPost';
import {getFriendPost} from '@/apis/getFriendPost';
import {Post, PostsResponse, ReactionStat} from '@/types/postTypes';
import {getAllPosts} from '@/apis/getAllPosts';
import {getReaction} from '@/apis/getReaction';
import {patchReaction} from '@/apis/patchReaction';

// 응답 데이터의 타입 정의
class PostStore {
  posts: Post[] = [];
  next: string | null = null;
  previous: string | null = null;
  isLoading: boolean = false;
  isLoadingMore: boolean = false;
  error: string | null = null;
  reactionStat: ReactionStat | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  async fetchMyPosts(tab: string) {
    console.log('📞 fetchMyPosts 호출됨, tab:', tab);

    this.isLoading = true;
    this.error = null;

    try {
      const response = await getPost(tab);
      console.log('✅ API 성공, 데이터 길이:', response.results?.length);

      runInAction(() => {
        this.posts = response.results || [];
        this.error = null;
        this.isLoading = false;
      });
    } catch (error) {
      console.log('❌ fetchMyPosts 에러 발생:', error);
      runInAction(() => {
        this.error = '데이터를 불러오는 중 오류가 발생했습니다.';
        this.isLoading = false;
        this.posts = [];
      });
    }
  }

  // 친구 데이터를 불러오는 함수
  async fetchFriendPosts(userId: number) {
    console.log('🔍 fetchFriendPosts 호출됨, userId:', userId);
    this.isLoading = true;
    this.error = null;
    try {
      const response = await getFriendPost(userId);
      console.log('📦 친구 게시물 응답:', response);

      runInAction(() => {
        const {results, next, previous}: PostsResponse = response;
        this.posts = results;
        this.next = next;
        this.previous = previous;
        this.isLoading = false;
      });
    } catch (error) {
      console.error('❌ fetchFriendPosts 에러:', error);
      runInAction(() => {
        this.error = '데이터를 불러오는 중 오류가 발생했습니다.';
        this.isLoading = false;
        this.posts = [];
      });
    }
  }

  // 전체 데이터를 불러오는 함수
  async fetchAllPosts() {
    console.log('🚀 fetchAllPosts 시작');
    this.isLoading = true;
    this.error = null;

    try {
      console.log('🔄 getAllPosts API 호출 전');
      const response = await getAllPosts();
      console.log('✅ getAllPosts API 호출 후');
      console.log('📦 fetchAllPosts 응답:', response);

      runInAction(() => {
        const {results, next, previous}: PostsResponse = response.data;
        console.log('📦 fetchAllPosts results:', results?.length, '개');
        this.posts = results;
        this.next = next;
        this.previous = previous;
        this.isLoading = false;
      });
    } catch (error) {
      console.error('❌ fetchAllPosts 에러:', error);
      runInAction(() => {
        this.error = '데이터를 불러오는 중 오류가 발생했습니다.';
        this.isLoading = false;
        this.posts = [];
      });
    }
  }

  // 무한스크롤: 더 많은 게시물 불러오기
  async fetchMoreAllPosts() {
    if (!this.next || this.isLoadingMore) {
      return;
    }

    this.isLoadingMore = true;
    this.error = null;

    try {
      const response = await fetch(this.next);
      const data = await response.json();

      runInAction(() => {
        const {results, next, previous}: PostsResponse = data;
        this.posts = [...this.posts, ...results];
        this.next = next;
        this.previous = previous;
        this.isLoadingMore = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = '추가 데이터를 불러오는 중 오류가 발생했습니다.';
        this.isLoadingMore = false;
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
      const response = await fetch(this.next);
      const data = await response.json();

      runInAction(() => {
        const {results, next, previous}: PostsResponse = data;
        this.posts = [...this.posts, ...results];
        this.next = next;
        this.previous = previous;
        this.isLoadingMore = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = '추가 데이터를 불러오는 중 오류가 발생했습니다.';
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
      const response = await fetch(this.next);
      const data = await response.json();

      runInAction(() => {
        const {results, next, previous}: PostsResponse = data;
        this.posts = [...this.posts, ...results];
        this.next = next;
        this.previous = previous;
        this.isLoadingMore = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = '추가 데이터를 불러오는 중 오류가 발생했습니다.';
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
      console.log('반응:', response);
      runInAction(() => {
        this.reactionStat = response;
      });
    } catch (error) {
      runInAction(() => {
        this.error = '데이터를 불러오는 중 오류가 발생했습니다.';
      });
    }
  }

  // 리액션 단일 변경
  async updateReaction(postId: number, iconType: number) {
    try {
      const response = await patchReaction(postId, iconType);

      console.log('반응:', response);
      runInAction(() => {
        this.reactionStat = response;
        const post = this.posts.find(p => p.id === postId);
        if (post) {
          post.hasReactions = response.hasReactions;
        }
      });
    } catch (error) {
      runInAction(() => {
        this.error = '데이터를 불러오는 중 오류가 발생했습니다.';
      });
    }
  }
}

const postStore = new PostStore();
export default postStore;
