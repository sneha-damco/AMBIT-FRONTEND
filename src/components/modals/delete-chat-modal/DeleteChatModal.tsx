import Button from '@components/ui/Button';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';


interface IDeleteChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  chatTitle: string;
}

const DeleteChatModal: React.FC<IDeleteChatModalProps> = ({ isOpen, onClose, onConfirm, chatTitle }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { content = {} } = useSelector((s: any) => s?.content || {});

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  const modalClasses = `fixed inset-0 shadow-md z-50 flex items-center justify-center transition-transform duration-500 ${
    isOpen ? 'translate-y-0' : '-translate-y-[1500px]'
  }`;

  return (
    <div className={modalClasses}>
      <div className='z-30 fixed inset-0 flex items-center justify-center bg-black bg-opacity-50'>
        <div className='bg-white p-30 rounded-6 space-y-8 max-w-md'>
          <div className='text-center'>
            <h3 className='text-lg font-semibold mb-2'>{content['delete_chat_title'] || 'Delete Chat'}</h3>
            {chatTitle && (
              <p className='text-sm text-gray-500 mt-2 font-medium'>
                {content[`delete_chat_message`] || `Are you sure you want to delete ${chatTitle} chat?`}
              </p>
            )}
          </div>
          <div className='flex justify-center space-x-4'>
            <Button
              title={content['cancel_btn'] || 'Cancel'}
              onClick={onClose}
              type='secondary'
              className='px-6'
              disabled={isDeleting}
            />
            <Button
              title={
                isDeleting ? (
                  <div className='flex items-center space-x-2'>
                    <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></div>
                    <span>Deleting...</span>
                  </div>
                ) : (
                  content['delete_btn'] || 'Delete'
                )
              }
              onClick={handleConfirm}
              className='bg-red-600 hover:bg-red-700 px-6'
              disabled={isDeleting}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteChatModal;
