import './llm.css';
import ReactMarkdown from 'react-markdown';
import LLMDropdown from './llmDropdown';
import copy from 'copy-to-clipboard';
import parse from 'html-react-parser';
import useSearchFields from '@hooks/useSearchFields';
import { Avatar, styled, Tooltip, tooltipClasses, TooltipProps } from '@mui/material';
import { addToast, handleSetChatQueries } from '@store/action-creators';
import { AppDispatch, RootState } from '@store/store';
import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ADD_RESPONSE, LIKE_MESSAGE_STATE } from '@constants/StoreConstants';
import { MESSAGE } from '@constants/SocketConstants';
import { BotImg, BotImg2, ChatLoaderGif } from '@assets/img';
import { getCurrentDateTimeString } from '@utils/convertToPythonDate';
import { extractTime } from '@utils/extractTime';
import CopyIcon from '@assets/svg/CopyIcon';
import ThumbsUpIcon from '@assets/svg/ThumbsUpIcon';
import ThumbsDownIcon from '@assets/svg/ThumbsDownIcon';
import PersonIcon from '@assets/svg/PersonIcon';
import { addSocketListener, removeSocketListener } from '@socket';
import { QueryType } from '@constants/enumConstants';
import { safelyParseJWT } from '@utils/authUtils';
import { handleLikeMessage } from '@store/api-calls/chatCalls';
import { InputV1 } from '@components/ui/Input';




export type Query = {
  id: any;
  content: string;
  query: string;
  response: string;
  created_at: string;
  recipient: string;
  sender: string;
  session_id: string;
  type: string;
  updated_at: string;
  username: string;
  reference?: string;
  chat_id: any;
};

const Chatbot = () => {
  const [selectedLLM, setSelectedLLM] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const { chat_id } = useParams(); // ✅ Uncomment this line
  const dispatch = useDispatch<AppDispatch>();

  const scrollableDivRef = useRef<any>(null);

  const handleScrollBottom = useCallback(() => {
    const scrollableDiv = scrollableDivRef.current;

    if (scrollableDiv) {
      scrollableDiv.scrollTop = scrollableDiv.scrollHeight;
      // Use requestAnimationFrame for smoother scrolling
      // requestAnimationFrame(() => {
      //   // Ensure we scroll to the very bottom
      //   const scrollHeight = scrollableDiv.scrollHeight;
      //   const clientHeight = scrollableDiv.clientHeight;
      //   const maxScrollTop = scrollHeight - clientHeight;
        
      //   // Add a small delay to ensure content is rendered
      //   setTimeout(() => {
      //     scrollableDiv.scrollTop = Math.max(0, maxScrollTop);
      //   }, 50);
      // });
    }
  }, []);

  const {
    chatQueries: queries,
    chatResponseLoading,
    chatQueriesLoading,
    selectedConversationId,
    likedMessages,
  } = useSelector((s: any) => s?.chat);
  const { result, searchQuery, onChange, resultsCount, setQuery } = useSearchFields({
    originalArr: queries ?? [],
  });

  const token = localStorage.getItem('token');
  const fetchUserName = safelyParseJWT(token || '');

  const prevQueriesRef = useRef(queries);
  const prevResultRef = useRef(result);

  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.pathname === '/') {
      dispatch({ type: 'RESET_CHAT_QUERIES' });
      navigate('/', { replace: true });
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    if (prevQueriesRef.current !== queries) {
      console.info('queries reference changed');
    }
    if (prevResultRef.current !== result) {
      console.info('result reference changed');
    }

    prevQueriesRef.current = queries;
    prevResultRef.current = result;
  }, [queries, result]);

  const displayMessages = useMemo(() => {
    return searchQuery ? result : queries;
  }, [searchQuery, result, queries]);

  const profileImage = useSelector((state: RootState) => state.profile.profileImage);

  const LightTooltip = useMemo(() => styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} />
  ))(() => ({
    [`& .${tooltipClasses.arrow}`]: {
      '&:before': {
        border: '1px solid rgba(0, 0, 0, 0.25)',
      },
      color: '#F0FAFE',
    },
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: '#F4FAFE',
      color: '#000000',
      boxShadow: '0px 0px 4px 0px rgba(0, 0, 0, 0.25)',
      border: '1px solid rgba(0, 0, 0, 0.25)',
    },
  })), []);

  useEffect(() => {
    handleScrollBottom();
  }, [handleScrollBottom]);

  useEffect(() => {
    setQuery(''); // 👈 Clear search input
  }, [selectedConversationId, setQuery]);

  useEffect(() => {
    handleScrollBottom();
  }, [chatResponseLoading, result, handleScrollBottom]);

  // Handle window resize for better scroll behavior on different screen sizes
  useEffect(() => {
    const handleResize = () => {
      // Small delay to ensure DOM is updated
      setTimeout(() => {
        handleScrollBottom();
      }, 100);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleScrollBottom]);

  useEffect(() => {
    const handleMessage = (data: any) => {
      dispatch({
        type: ADD_RESPONSE,
        payload: data,
      });
    };

    // Use the safe listener functions
    addSocketListener(MESSAGE, handleMessage);

    return () => {
      removeSocketListener(MESSAGE, handleMessage);
    };
  }, [dispatch, addSocketListener, removeSocketListener, MESSAGE, ADD_RESPONSE]);

  // Add a ref to track the last loaded chat ID to prevent duplicate calls
  const lastLoadedChatIdRef = useRef<string | null>(null);

  // ✅ Improved useEffect to handle chat_id parameter changes with better checks
  useEffect(() => {
    // Prevent duplicate API calls for the same chat
    if (chat_id === lastLoadedChatIdRef.current) {
      return;
    }

    if (chat_id && chat_id !== 'new') {
      lastLoadedChatIdRef.current = chat_id;
      dispatch(handleSetChatQueries(chat_id));
    } else if (chat_id === 'new') {
      lastLoadedChatIdRef.current = 'new';
      dispatch({ type: 'NEW_CHAT' });

      setTimeout(() => {
        if (chat_id === 'new' && queries?.length > 0) {
          dispatch({ type: 'NEW_CHAT' });
        }
      }, 100);
    }
  }, [chat_id, dispatch, queries?.length, handleSetChatQueries]);

  const handleCopy = useCallback(async (text: string, id: string) => {
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId('');
    }, 4000);
    dispatch(
      addToast({
        severity: 'success',
        msg: 'Copied to clipboard',
      })
    );
    const regex = new RegExp('<br/>', 'g');
    copy(text.replace(regex, ''));
  }, [dispatch]);

  const escapeRegex = useCallback((text: string) => {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }, []);

  const handleSearch = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      event,
      fields: ['content'],
    });
  }, [onChange]);

  const renderReferences = useCallback((reference: string | string[]) => {
    let refs: string[] = [];

    if (Array.isArray(reference)) {
      refs = reference.map(r => r.trim()).filter(Boolean);
    } else if (typeof reference === 'string') {
      // Remove brackets, quotes, then split by `','` or comma
      const cleaned = reference.replace(/^\[|\]$/g, '').replace(/['"]+/g, '');
      refs = cleaned
        .split(/,(?=\s*[^,]*:)/) // split only where it seems like new key:value pair
        .map(r => r.trim())
        .filter(r => r.length > 0);
    }

    if (!refs.length) return null;

    return (
      <div
        className='mt-6 italic font-normal text-[12.5px] leading-[23px] tracking-[0] text-gray-500'
        style={{ fontFamily: 'Lato, sans-serif' }}
      >
        <div className='mb-1 text-[13px] text-gray-600 font-semibold italic'>
          <b>Reference from -</b>
        </div>

        {refs.map((ref, index) => {
          const colonIndex = ref.indexOf(':');
          const key = colonIndex !== -1 ? ref.slice(0, colonIndex).trim() : '';
          const value = colonIndex !== -1 ? ref.slice(colonIndex + 1).trim() : ref;
          const isLink = /^https?:\/\//i.test(value);

          return (
            <div key={index} className='mb-1'>
              {key && <strong className='text-gray-600'>{key}:</strong>}{' '}
              {isLink ? (
                <a href={value} target='_blank' rel='noopener noreferrer' className='text-blue-500 underline break-all'>
                  {value}
                </a>
              ) : (
                <span className='text-blue-500'>{value}</span>
              )}
            </div>
          );
        })}
      </div>
    );
  }, []);

  const getHighlightedText = useCallback((content: string, highlight: string) => {
    if (!highlight) return [parse(content)];

    const escapedHighlight = escapeRegex(highlight);
    const parts = content.split(new RegExp(`(${escapedHighlight})`, 'gi'));

    return parts.map((part, index) =>
      part.toLowerCase() === highlight.toLowerCase() ? (
        <span key={index} className='bg-yellow-200 text-yellow-900'>
          {parse(part)}
        </span>
      ) : (
        <span key={index}>{parse(part)}</span>
      )
    );
  }, [escapeRegex]);

  const handleLikeMessageClick = useCallback((messageId: string) => {
    const currentState = likedMessages[messageId];
    const newLikedState = currentState === true ? null : true;

    dispatch({
      type: LIKE_MESSAGE_STATE,
      payload: {
        [messageId]: newLikedState,
      },
    });
    handleLikeMessage(messageId, newLikedState);
  }, [dispatch, likedMessages]);

  const handleDislikeMessageClick = useCallback((messageId: string) => {
    const currentState = likedMessages[messageId];
    const newLikedState = currentState === false ? null : false;

    dispatch({
      type: LIKE_MESSAGE_STATE,
      payload: {
        [messageId]: newLikedState,
      },
    });
    handleLikeMessage(messageId, newLikedState);
  }, [dispatch, likedMessages]);

  if (
    (!selectedConversationId || queries?.length === 0) &&
    chat_id !== 'new' &&
    !chatQueriesLoading &&
    !chatResponseLoading
  ) {
    return (
      <div className='px-4 sm:px-8 lg:px-20 relative w-full h-full bg-gradient-to-b from-gray-200 to-gray-100'>
        {chatQueriesLoading && (
          <div className='w-full h-full flex justify-center items-center absolute -left-0 top-5'>
            <div className='animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-blue-700'></div>
          </div>
        )}
        <div className='pt-20 sm:pt-30 lg:pt-40 flex flex-col gap-20 sm:gap-28 lg:gap-36 items-center'>
          <div className='flex flex-col gap-2'>
            <h1 className='bg-gradient-to-r from-blue-500 to-green-500 text-transparent bg-clip-text text-20 sm:text-25 lg:text-30 font-400 text-center'>
              Hello, {fetchUserName?.sub}
            </h1>
            <h1 className='text-grayText text-20 sm:text-25 lg:text-30 font-400 text-center'>How can I help you today?</h1>
          </div>
          <div className='flex justify-center'>
            <div className='rounded-full bg-white border-1 border-botQueryBorder p-20 sm:p-30 lg:p-40'>
              <img src={BotImg2} alt='bot_img' className='w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24' />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state during chat transitions (including after delete)
  if (chatQueriesLoading) {
    return (
      <div className='px-4 sm:px-8 lg:px-20 relative w-full h-full bg-gradient-to-b from-gray-200 to-gray-100'>
        <div className='w-full h-full flex justify-center items-center'>
          <div className='animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-blue-700'></div>
        </div>
      </div>
    );
  }

  return (
    <div className='px-4 sm:px-8 lg:px-20 pb-6 sm:pb-8 lg:pb-10 flex flex-col gap-20 sm:gap-28 lg:gap-36 w-full h-full bg-gradient-to-b from-gray-200 to-gray-100'>
      <div className='flex flex-col gap-6 sm:gap-8 lg:gap-10'>
        <div className='py-12 sm:py-16 lg:py-20 border-b border-dividerGrayBorder'>
          <div className='flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4'>
            {/* <div className='flex w-full sm:w-auto'>
              <LLMDropdown selectedLLM={selectedLLM} setSelectedLLM={setSelectedLLM} />
            </div> */}
            <div className='flex-1 w-full'>
              <InputV1
                className='!border-searchInputBorder'
                value={searchQuery}
                onChange={handleSearch}
                type='search'
                placeholder='Search'
              />
            </div>
          </div>

          {searchQuery && (
            <h1 className='text-12 sm:text-13 lg:text-14 font-600 text-sidebarChatTitle mt-2 sm:mt-0'>
              Match Found : <span>{resultsCount}</span>
            </h1>
          )}
        </div>
      </div>
      <div
        style={{
          // height: 'calc(100vh - 250px)',
          // minHeight: '300px',
          height:'-webkit-fill-available'
        }}
        ref={scrollableDivRef}
        className='flex flex-col gap-20 sm:gap-28 lg:gap-36 overflow-y-auto pr-4 sm:pr-6 lg:pr-10'
      >
        {!searchQuery && queries?.length === 0 && !chatResponseLoading && !chatQueriesLoading && chat_id === 'new' ? (
          // Show greeting message specifically for new chat
          <div className='flex gap-4 sm:gap-6 lg:gap-8 items-start'>
            <img src={BotImg} alt='bot_img' className='w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full mt-[12px] sm:mt-[16px] lg:mt-[20px]' />
            <div className='max-w-[85%] sm:max-w-[80%] flex flex-col gap-2 sm:gap-3 lg:gap-4'>
              <h1 className='text-11 sm:text-12 lg:text-13 font-400 text-queryTime'>{extractTime(getCurrentDateTimeString())}</h1>
              <h1 className='rounded-tl-none border-botQueryBorder bg-white rounded-8 border-1 p-8 sm:p-10 lg:p-14 text-12 sm:text-13 lg:text-14 font-400'>
                <div className='prose max-w-none'>
                  Greetings, I am Ambit AI Assistant! please ask anything about Ambit servives and offerings. I
                  would be happy to assist you
                </div>
              </h1>
            </div>
          </div>
        ) : (
          displayMessages?.map((item: Query, index: number) => {
            const uniqueKey = `${item.id}_${index}`;
            const userStyle = 'rounded-tr-none border-userQueryBorder bg-[#004B5C] bg-userQueryBg text-white';
            const botStyle = 'rounded-tl-none border-botQueryBorder bg-white';
            return (
              <div key={uniqueKey} className='flex flex-col gap-20 sm:gap-28 lg:gap-36'>
                {item?.sender?.toLocaleLowerCase() === QueryType.BOT && item?.content !== 'No content' && (
                  <div className='flex gap-4 sm:gap-6 lg:gap-8 items-start'>
                    <img src={BotImg} alt='user_img' className='w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full mt-[12px] sm:mt-[16px] lg:mt-[20px]' />
                    <div className='max-w-[85%] sm:max-w-[80%] flex flex-col gap-2 sm:gap-3 lg:gap-4'>
                      <h1 className='text-11 sm:text-12 lg:text-13 font-400 text-queryTime'>{extractTime(item?.created_at)}</h1>
                      <h1 className={`rounded-8 border-1 p-8 sm:p-10 lg:p-14 text-12 sm:text-13 lg:text-14 font-400 ${botStyle}`}>
                        {searchQuery ? (
                          <div>
                            {getHighlightedText(item?.content || '', searchQuery)}
                            {item?.reference && renderReferences(item.reference)}
                          </div>
                        ) : (
                          <div className='prose max-w-none'>
                            <ReactMarkdown>{item?.content || ''}</ReactMarkdown>

                            {item?.reference && renderReferences(item.reference)}
                          </div>
                        )}
                      </h1>
                      <div className='flex items-center space-x-1 sm:space-x-2 mt-1 sm:mt-2 pl-1'>
                        {item?.chat_id && (
                          <LightTooltip
                            arrow
                            title={
                              <React.Fragment>
                                <p className='font-400 text-13'>Copy</p>
                              </React.Fragment>
                            }
                            placement='top'
                          >
                            <div
                              onClick={() => handleCopy(item?.content, item?.id)}
                              className={`w-fit ${copiedId === item?.id ? 'pointer-events-none' : 'cursor-pointer'}`}
                            >
                              <CopyIcon
                                w='24'
                                h='24'
                                className={`${copiedId === item?.id ? 'fill-chatIconGrayFill' : 'fill-queryIconFill'}`}
                              />
                            </div>
                          </LightTooltip>
                        )}
                        {item?.chat_id && (
                          <LightTooltip arrow title={'like'} placement='top'>
                            <div
                              className={`cursor-pointer transition-colors duration-300 ${
                                likedMessages[item.id] === true ? 'text-[#4873C7]' : 'text-gray-400'
                              }`}
                              onClick={() => handleLikeMessageClick(item.id)}
                            >
                              <ThumbsUpIcon className='fill-current' />
                            </div>
                          </LightTooltip>
                        )}

                        {item?.chat_id && (
                          <LightTooltip arrow title={'dislike'} placement='top'>
                            <div
                              className={`cursor-pointer transition-colors duration-300 ${
                                likedMessages[item.id] === false ? 'text-[#FF0000]' : 'text-gray-400'
                              }`}
                              onClick={() => handleDislikeMessageClick(item.id)}
                            >
                              <ThumbsDownIcon className='fill-current relative top-1 -left-1 ' />
                            </div>
                          </LightTooltip>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                {item?.sender?.toLocaleLowerCase() === QueryType.USER && (
                  <div className='flex flex-col gap-1 sm:gap-2 items-end'>
                    <div className='flex gap-4 sm:gap-6 lg:gap-8 items-start justify-end'>
                      <div className='flex flex-col items-end'>
                        <h1 className='text-11 sm:text-12 lg:text-13 font-500 text-queryTime'>{extractTime(item?.created_at)}</h1>
                        {/* <h1 className={`rounded-8 border-1 p-14 text-14 font-400 ${botStyle}`}> */}
                        <h1 className={`rounded-8 border-1 p-8 sm:p-10 lg:p-14 text-12 sm:text-13 lg:text-14 font-400 ${userStyle}`}>
                          {searchQuery ? (
                            <div>
                              {getHighlightedText(item?.content || '', searchQuery)}
                              {item?.reference && (
                                <div className='mt-2 text-gray-500 text-sm italic'>
                                  Reference from{' '}
                                  {Array.isArray(item.reference)
                                    ? (item.reference as string[]).join(', ')
                                    : (item.reference || '').replace(/[[\]()']/g, '')}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div>
                              {parse(item?.content)}
                              {item?.reference && (
                                <div className='mt-2 text-gray-500 text-sm italic'>
                                  Reference from{' '}
                                  {Array.isArray(item.reference)
                                    ? (item.reference as string[]).join(', ')
                                    : (item.reference || '').replace(/[[\]()']/g, '')}
                                </div>
                              )}
                            </div>
                          )}
                        </h1>
                      </div>
                      <Avatar
                        src={profileImage || undefined}
                        alt='user_img'
                        sx={{
                          width: { xs: 24, sm: 28, lg: 32 },
                          height: { xs: 24, sm: 28, lg: 32 },
                          borderRadius: '50%',
                          marginTop: { xs: '12px', sm: '16px', lg: '20px' },
                          bgcolor: '#ffffff', // optional: white bg for contrast
                        }}
                      >
                        {!profileImage && (
                          <PersonIcon /> // gray-400 + optional size
                        )}
                      </Avatar>
                      {/* <img src={profileImage} alt='user_img' className='w-8 h-8 rounded-full mt-[20px]' /> */}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
        {chatResponseLoading &&
          displayMessages?.[displayMessages.length - 1]?.sender?.toLowerCase() === QueryType.USER && (
            <div className='flex gap-4 sm:gap-6 lg:gap-8 items-start'>
              <img src={BotImg} alt='user_img' className='w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full mt-[12px] sm:mt-[16px] lg:mt-[20px]' />
              <div className='rounded-tl-none border-botQueryBorder bg-white rounded-8 border-1 p-6 sm:p-8 lg:p-10'>
                <img src={ChatLoaderGif} alt='chat_loader' className='w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6' />
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default Chatbot;
