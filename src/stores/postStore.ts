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
    console.log('🔄 에러 초기화됨:', this.error);

    try {
      const response = await getPost(tab);
      console.log('🔍 실제 응답:', response);
      console.log('✅ API 성공, 데이터 길이:', response.results?.length);

      runInAction(() => {
        this.posts = response.results || [];
        this.error = null; // 한번 더 명시적으로
        this.isLoading = false;
        console.log('✅ 상태 업데이트 완료, error:', this.error);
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
    this.isLoading = true;
    this.error = null;
    try {
      const response = await getFriendPost(userId);

      // 응답 타입에 맞춰서 상태 업데이트
      runInAction(() => {
        const {results, next, previous}: PostsResponse = response.data;
        this.posts = results;
        this.next = next;
        this.previous = previous;
        this.isLoading = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = '데이터를 불러오는 중 오류가 발생했습니다.';
        this.isLoading = false;
        this.posts = [];
      });
    }
  }

  // 전체 데이터를 불러오는 함수
  async fetchAllPosts() {
    this.isLoading = true;
    this.error = null;

    try {
      const response = await getAllPosts();

      // 응답 타입에 맞춰서 상태 업데이트
      runInAction(() => {
        const {results, next, previous}: PostsResponse = response.data;
        console.log('이게 데이터야!!', results);
        this.posts = results;
        this.next = next;
        this.previous = previous;
        this.isLoading = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = '데이터를 불러오는 중 오류가 발생했습니다.';
        this.isLoading = false;
        this.posts = [];
      });
    }
  }

  // 무한스크롤: 더 많은 게시물 불러오기
  async fetchMoreAllPosts() {
    // next URL이 없거나 이미 로딩 중이면 실행하지 않음
    if (!this.next || this.isLoadingMore) {
      return;
    }

    this.isLoadingMore = true;
    this.error = null;

    try {
      // next URL을 직접 호출 (axios 등의 http 클라이언트 사용)
      const response = await fetch(this.next);
      const data = await response.json();

      runInAction(() => {
        const {results, next, previous}: PostsResponse = data;
        // 기존 posts에 새로운 결과 추가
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
      // 응답 타입에 맞춰서 상태 업데이트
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
