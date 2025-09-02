import React, { useEffect, useState, useCallback } from 'react';
import { debounce } from 'lodash';
import { SearchIcon } from '@assets/svg';
import { useDispatch, useSelector } from 'react-redux';
import { bindActionCreators } from 'redux';
import { actionCreators } from '@store/index';
import useAppCreation from '@hooks/useAppCreation';
import UserDetailsTable from './UserDetailsTable';
import { InputV1 } from '@components/ui/Input';

const DataSource = () => {
  const controller = useAppCreation();
  const dispatch = useDispatch();
  const { getUsers } = bindActionCreators(actionCreators, dispatch);

  const [sortedDataPopulated, setSortedDataPopulated] = useState(false);

  // Get users from Redux store
  const users = useSelector((state: any) => {
    const userData = state.allUsers.users ?? [];
    // Handle case where API returns {message: Array}
    if (userData && typeof userData === 'object' && userData.message && Array.isArray(userData.message)) {
      return userData.message;
    }
    return userData;
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = React.useState(1);

  const [tableData, setTableData] = useState<any[]>([]);

  const [sortedData, setSortedData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [sortOrder, setSortOrder] = useState('asc');
  const [currentSortColumn, setCurrentSortColumn] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      const filtered = value.trim().length
        ? tableData.filter(item =>
            Object.values(item).some(v => typeof v === 'string' && v.toLowerCase().includes(value.toLowerCase()))
          )
        : tableData;

      setSortedData(filtered);
      setPage(1);
      setIsSearching(false);
    }, 300),
    [tableData]
  );

  // Cleanup debounced function on unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  useEffect(() => {
    if (users && Array.isArray(users) && users.length > 0) {
      setTableData(users);
      setSortedData(users);
      setSortedDataPopulated(true);
      setIsLoading(false);
    } else {
      setTableData([]);
      setSortedData([]);
      setSortedDataPopulated(false);
      setIsLoading(true);
    }
  }, [users]);

  useEffect(() => {
    if (!users || !Array.isArray(users) || users.length <= 0) {
      setIsLoading(true);
      getUsers();
    }
  }, [users, getUsers]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    setIsSearching(value.length > 0);
    debouncedSearch(value);
  };

  const handleSortClick = (param: string) => {
    let newSortOrder = 'asc';
    if (currentSortColumn === param) {
      newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
      setSortOrder(newSortOrder);
    } else {
      setCurrentSortColumn(param);
      setSortOrder('asc');
    }

    const sortData = [...sortedData].sort((a: any, b: any) => {
      const aValue = a?.[param];
      const bValue = b?.[param];

      if (aValue == null || bValue == null) return 0;

      if (param === 'created_at' || param === 'updated_at') {
        const aDate = new Date(aValue).getTime();
        const bDate = new Date(bValue).getTime();

        if (isNaN(aDate) || isNaN(bDate)) {
          return newSortOrder === 'asc'
            ? String(aValue).localeCompare(String(bValue))
            : String(bValue).localeCompare(String(aValue));
        }

        if (newSortOrder === 'asc') {
          return aDate - bDate;
        } else {
          return bDate - aDate;
        }
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return newSortOrder === 'asc'
          ? aValue.toLowerCase().localeCompare(bValue.toLowerCase())
          : bValue.toLowerCase().localeCompare(aValue.toLowerCase());
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return newSortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }

      if (Date.parse(aValue) && Date.parse(bValue)) {
        const aDate = new Date(aValue).getTime();
        const bDate = new Date(bValue).getTime();

        if (newSortOrder === 'asc') {
          return aDate - bDate;
        } else {
          return bDate - aDate;
        }
      }

      return 0;
    });
    setSortedData(sortData);
  };

  return (
    <div className='p-16  bg-white w-full border border-stone-200 rounded-md space-y-4 h-fit'>
      {/* Input field with search icon */}
      <div className='w-full flex flex-col sm:flex-row justify-between border-b-1 border-dividerGrayBorder2 gap-4'>
        <div className='text-16 sm:text-18 font-600 pt-8'>
          {isSearching ? 'Searching...' : `Total ${sortedData?.length} Users`}
        </div>
        <div className='relative w-full sm:w-1/3 pb-16'>
          <div className='absolute inset-y-0 start-1 flex items-center ps-6 pb-16 pointer-events-none'>
            <SearchIcon className='w-4 h-4  text-gray-500 dark:text-gray-400' />
          </div>
          <label htmlFor='dataSource' hidden>
            Data Source
          </label>
          <InputV1
            type='search'
            className='w-full'
            id='dataSource'
            placeholder='Search'
            inputProps={{ maxLength: 50 }}
            value={search}
            onChange={handleSearchChange}
          />
          {isSearching && (
            <div className='absolute right-3 top-1/2 transform -translate-y-1/2'>
              <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500'></div>
            </div>
          )}
        </div>
      </div>

      {/* Table Data */}
      <UserDetailsTable
        sortedData={sortedData}
        handleSortClick={handleSortClick}
        controller={controller}
        currentSortColumn={currentSortColumn}
        sortOrder={sortOrder}
        isLoading={isLoading}
      />
    </div>
  );
};

export default DataSource;
