import { QueryType, ToastTypeEnum } from '../constants/enumConstants';
import { ComparisonDataItem } from '../types/types';
import { showErrorToast, showSuccessToast } from '../store/action-creators';
import { v4 as uuidv4 } from 'uuid';
import { getCurrentDateTimeString } from './convertToPythonDate';
import { safelyParseJWT } from './authUtils';

export const convertSnakeToTitleCase = (input: string): string => {
  var words = input.split('_');
  let modifiedWords: Array<string> = [];
  words.forEach(element => {
    modifiedWords.push(element[0]?.toUpperCase() + element.slice(1, element.length));
  });
  return modifiedWords.join(' ');
};

export const CapitalizeEachWord = (input: string): string => {
  var words = input.split(' ');
  let CapitalizedWords: Array<string> = [];
  words.forEach(element => {
    CapitalizedWords.push(element[0]?.toUpperCase() + element.slice(1, element.length));
  });
  return CapitalizedWords.join(' ');
};

export const convertBytestoMegaBytes = (size: string | number): string => {
  const decimals = 2;
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const _sizeInBytes = parseFloat(size as string);

  if (isNaN(_sizeInBytes) || _sizeInBytes <= 0) return '-';

  const i = Math.floor(Math.log(_sizeInBytes) / Math.log(k));
  const sizeFormatted = (_sizeInBytes / Math.pow(k, i)).toFixed(decimals);
  return `${sizeFormatted} ${sizes[i]}`;
};

export const convertToLLMComparisionArray = (input: Record<string, any>, allLlms: Array<any>): ComparisonDataItem[] => {
  return Object.entries(input).map(([serviceName, serviceDetails]) => {
    const { processing_time, response, token_limit, training_set_size } = serviceDetails;

    return {
      llmName: serviceName,
      response,
      processingTime: processing_time,
      tokenLimit: token_limit,
      trainingSetSize: training_set_size,
      id: serviceName.toLowerCase(),
      key: allLlms?.find(x => x.model == serviceName)?.key,
    };
  });
};

export { showSuccessToast, showErrorToast };

export const handleInitiateChat = (newConversationId: string) => {
  return {
    _id: uuidv4(),
    content:
      'Greetings, I am Damco Insurance AI Assistant! Please ask anything about Damco Insurance, our products and service offerings. I would be happy to assist you.',
    conversation_id: newConversationId,
    created_at: getCurrentDateTimeString(),
    recipient: QueryType.USER,
    sender: QueryType.BOT,
    session_id: uuidv4(),
    type: 'greeting', // Optional: helps identify later
    updated_at: getCurrentDateTimeString(),
    username: '',
  };
};

export const isTokenExpired = (token: string) => {
  try {
    if (!token) return true;

    const decoded = safelyParseJWT(token);
    if (!decoded) return true;

    return decoded.exp * 1000 < Date.now(); // exp is in seconds
  } catch (e) {
    return true;
  }
};
