import SidebarChats from './SidebarChats';
import SidebarNavigation from './SidebarNavigation';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';

const Sidebar = () => {
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const isKnowledgeSource = location.pathname === '/knowledge-source';
  const isLibrarySource = location.pathname === '/library';
  const isChatReviewScreen = location.pathname === '/chat-review';
  const isUserDataScreen = location.pathname === '/user-details';
  const isEditChatScreen = location.pathname.startsWith('/edit-chatting/');
  const isLogin = location.pathname === '/login';

  return (
    <div className='flex relative'>
      {/* Blue sidebar - always visible */}
      {!isLogin &&
        !isKnowledgeSource &&
        !isLibrarySource &&
        !isChatReviewScreen &&
        !isUserDataScreen &&
        !isEditChatScreen && <SidebarNavigation onToggleCollapse={setIsSidebarCollapsed} isCollapsed={isSidebarCollapsed} />}
      
      {/* SidebarChats */}
      {!isKnowledgeSource &&
        !isLibrarySource &&
        !isChatReviewScreen &&
        !isUserDataScreen &&
        !isEditChatScreen &&
        !isLogin && (
          <div className={`p-16 flex flex-col gap-10 shadow-sidebarChatsShadow border-l-1 border-themeBorder min-w-[320px] z-10 transition-all duration-300 lg:block ${
            isSidebarCollapsed ? 'lg:block hidden' : 'block'
          }`}>
            <SidebarChats />
          </div>
        )}
    </div>
  );
};

export default Sidebar;
