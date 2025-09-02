import { combineReducers } from 'redux';
import statusReducer from './statusReducer';
import toastReducer from './toastReducer';
import contentReducer from './contentReducer';
import chatReducer from './chatReducer';
import menuReducer from './menuReducer';
import connectReducer from './connectReducer';
import loginReducer from './loginReducer';
import llmReducer from './llmReducer';
import userReducer from './usersDetailsReducer';
import editchatEducer from './editEchat';
import profileReducer from './profileSlice';

const allReducers = {
  status: statusReducer,
  toast: toastReducer,
  content: contentReducer,
  chat: chatReducer,
  menu: menuReducer,
  connect: connectReducer,
  login: loginReducer,
  llm: llmReducer,
  allUsers: userReducer,
  editchat: editchatEducer,
  profile: profileReducer,
};

const reducers = combineReducers(allReducers);
export default reducers;
