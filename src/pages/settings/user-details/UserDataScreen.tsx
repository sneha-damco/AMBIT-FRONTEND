import { useEffect } from 'react';
import DataSource from './DataSource';
import { useDispatch } from 'react-redux';
import { bindActionCreators } from 'redux';
import { actionCreators } from '@store/index';

const UserDataScreen = () => {
  const dispatch = useDispatch();

  const { getUsers } = bindActionCreators(actionCreators, dispatch);

  // Check authentication
  const token = localStorage.getItem('token');

  useEffect(() => {
    getUsers();
    // const _interval = setInterval(() => {
    //   getUsers();
    // }, 30000);

    // return () => clearInterval(_interval);
  }, []);

  return (
    <div className='space-y-2 flex flex-col p-8'>
      <div className='flex flex-col'>
        <div className='flex items-center justify-between mt-4 ml-4'>
          <h4 className='text-22 font-700 tracking-wide text-pageHeader'>
            {/* {knowledgecontents["manage_knowledge_source"]} */}
            Users Details
          </h4>
        </div>
      </div>
      <DataSource />
    </div>
  );
};

export default UserDataScreen;
