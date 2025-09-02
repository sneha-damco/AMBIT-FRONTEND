import { ChatIcon } from '../assets/svg';
import Chatbot from '../pages/chatbot';
import { ElementConfig } from '../types/types';

export type routeListType = {
  title?: string;
  MenuIcon: any;
  route: string;
  className?: string;
  activeRoutes?: Array<string>;
  feature: string;
};

export const routeList: routeListType[] = [
  {
    title: 'Chats',
    MenuIcon: ChatIcon,
    route: '',
    className: '',
    activeRoutes: [''],
    feature: 'enableChats',
  },
];

export const routeWithElementList: ElementConfig[] = [
  {
    element: Chatbot,
    route: '/',
    feature: 'enableChats',
  },
];
