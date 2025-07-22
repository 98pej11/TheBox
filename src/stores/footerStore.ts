import {makeAutoObservable} from 'mobx';

class FooterStore {
  activeTab = '';

  constructor() {
    makeAutoObservable(this);
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }
}

export const footerStore = new FooterStore();
