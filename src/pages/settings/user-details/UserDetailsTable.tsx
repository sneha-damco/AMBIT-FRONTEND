import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Checkbox } from '@mui/material';
import { UseAppCreationReturnType } from '../../../types/types';
import { formatEtcToGmt } from '@utils/formatGmtToEtc';
import PaginationComponent from '@pages/settings/pagination';
import MultipleSelectCheckmarks from './DropdownCheckInput';

// Custom Separate Sort Arrows Component
const SeparateSortArrows: React.FC<{
  columnKey: string;
  currentSortColumn?: string | null;
  sortOrder?: string;
  onSortClick: (columnKey: string) => void;
}> = ({ columnKey, currentSortColumn, sortOrder, onSortClick }) => {
  const validCurrentSortColumn = currentSortColumn || null;
  const validSortOrder = sortOrder || 'asc';

  const isActive = validCurrentSortColumn === columnKey;
  const isAscending = validSortOrder === 'asc';

  const getUpArrowColor = () => {
    if (!isActive) {
      return '#9CA3AF';
    }
    return isAscending ? '#60A5FA' : '#9CA3AF';
  };

  const getDownArrowColor = () => {
    if (!isActive) {
      return '#9CA3AF';
    }
    return !isAscending ? '#60A5FA' : '#9CA3AF';
  };

  const handleUpClick = () => {
    if (isActive && isAscending) {
      onSortClick(columnKey);
    } else {
      onSortClick(columnKey);
    }
  };

  const handleDownClick = () => {
    if (isActive && !isAscending) {
      // If already descending, switch to ascending
      onSortClick(columnKey);
    } else {
      // Set to descending
      onSortClick(columnKey);
    }
  };

  return (
    <div className='flex items-center'>
      {/* Up Arrow */}
      <div
        onClick={handleUpClick}
        className='cursor-pointer transition-all duration-200 hover:scale-110 -mr-12'
        title={isActive && isAscending ? 'Sorted ascending' : ''}
      >
        <svg
          width='24'
          height='24'
          viewBox='0 0 25 24'
          xmlns='http://www.w3.org/2000/svg'
          className='transition-colors duration-200'
        >
          <path d='M9.16672 3L5.16672 7H8.16672V14H10.1667V7H13.1667L9.16672 3Z' fill={getUpArrowColor()} />
        </svg>
      </div>

      {/* Down Arrow */}
      <div
        onClick={handleDownClick}
        className='cursor-pointer transition-all duration-200 hover:scale-110 -ml-12'
        title={isActive && !isAscending ? 'Sorted descending' : !isActive ? '' : 'Sorted ascending'}
      >
        <svg
          width='24'
          height='24'
          viewBox='0 0 25 24'
          xmlns='http://www.w3.org/2000/svg'
          className='transition-colors duration-200'
        >
          <path d='M16.1667 17V10H14.1667V17H11.1667L15.1667 21L19.1667 17H16.1667Z' fill={getDownArrowColor()} />
        </svg>
      </div>
    </div>
  );
};

interface IUserDetailsTableProps {
  sortedData: any[];
  editable?: boolean;
  selectable?: boolean;
  handleSortClick: (columnKey: string) => void;
  controller: UseAppCreationReturnType;
  currentSortColumn?: string | null;
  sortOrder?: string;
  isLoading?: boolean;
}

const UserDetailsTable: React.FC<IUserDetailsTableProps> = ({
  sortedData,
  selectable,
  handleSortClick,
  controller,
  currentSortColumn,
  sortOrder,
  isLoading: externalLoading,
}) => {
  const { content = {} } = useSelector((s: any) => s?.content || {});

  const [selectAll, setSelectAll] = useState(false);
  const { state, setState } = controller;

  const [page, setPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [isLoading, setIsLoading] = useState(true);

  const paginatedData = React.useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;
    if (startIndex >= sortedData.length && page !== 1) {
      setPage(1);
      return sortedData.slice(0, rowsPerPage);
    }
    return sortedData.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedData, page, rowsPerPage]);

  const handleSelectAllChange = () => {
    setSelectAll(!selectAll);
    const _sortedData = structuredClone(sortedData ?? []);
    const _allRows = selectAll ? [] : _sortedData?.map((x: any) => x?._id).filter((x: any) => x !== false);

    setState(s => {
      return {
        ...s,
        selectedKnowledgeSource: _allRows,
      };
    });
  };

  const handleCheckboxClick = (id: string) => {
    const _sortedData = structuredClone(sortedData ?? []);
    const _state = structuredClone(state);
    const _row = _sortedData?.find((x: any) => x?._id === id);
    // const _selectedSources = state?.selectedKnowledgeSource ?? [];
    const _selectedSources = _state?.selectedKnowledgeSource ?? [];
    const _isExists = _selectedSources?.findIndex((x: any) => x === _row?._id) ?? -1;
    if (_isExists >= 0) {
      setState(s => {
        return {
          ...s,
          selectedKnowledgeSource: _selectedSources?.filter((x: string) => x !== id),
        };
      });
    } else {
      const _updatedSources = _selectedSources ?? [];
      _updatedSources.push(id);
      setState(s => {
        return {
          ...s,
          selectedKnowledgeSource: _updatedSources,
        };
      });
    }
  };

  useEffect(() => {
    
    // Use external loading state if provided, otherwise use internal logic
    if (externalLoading !== undefined) {
      setIsLoading(externalLoading);
    } else {
      // Show loader when data is being fetched or when sortedData is empty/undefined
      if (!sortedData || sortedData.length === 0) {
        setIsLoading(true);
      } else {
        setIsLoading(false);
      }
    }
  }, [sortedData, externalLoading]);

  // Mobile card view component
  const MobileCardView = ({ item, index }: { item: any; index: number }) => {
    const isChecked = state?.selectedKnowledgeSource?.includes(item?._id);
    
    return (
      <div 
        key={index}
        className={`mb-4 p-4 rounded-lg border ${
          isChecked
            ? 'bg-blue-50 border-blue-200'
            : 'bg-white border-gray-200 hover:bg-gray-50'
        } transition-colors duration-200`}
      >
        {selectable && (
          <div className='flex items-center justify-between mb-3'>
            <Checkbox
              value={selectAll || isChecked}
              checked={selectAll || isChecked}
              onClick={() => handleCheckboxClick(item?._id)}
            />
          </div>
        )}
        
        <div className='space-y-3'>
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Name</span>
            <span className='text-sm font-medium text-gray-900 truncate' title={item?.name}>
              {item?.name}
            </span>
          </div>
          
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Username</span>
            <span className='text-sm text-gray-700 truncate' title={item?.username}>
              {item?.username}
            </span>
          </div>
          
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Created On</span>
            <span className='text-sm text-gray-700' title={formatEtcToGmt(item?.created_at)}>
              {formatEtcToGmt(item?.created_at)}
            </span>
          </div>
          
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Last Updated</span>
            <span className='text-sm text-gray-700' title={formatEtcToGmt(item?.updated_at)}>
              {formatEtcToGmt(item?.updated_at)}
            </span>
          </div>
          
          {!selectable && (
            <div className='flex flex-col'>
              <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>User Role</span>
              <div className='mt-1'>
                <MultipleSelectCheckmarks username={item.username} />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className='px-1 flex-gsource flex-1 max-h-full overflow-y-auto scrollbar-thin scrollbar-thumb-bgLightestBlue scrollbar-track-lightBlue scrollbar-track-rounded-lg scrollbar-thumb-rounded-lg'>
      {isLoading ? (
        <div className='flex items-center justify-center min-h-[400px] bg-white'>
          <div className='animate-spin rounded-full h-16 w-16 border-b-2 border-blue-700'></div>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className='hidden lg:block'>
            <table className='w-full relative border-1 border-tableBorder table-fixed'>
              <thead className='border-1 border-tableBorder'>
                <tr className='bg-tableHeaderBg sticky top-0'>
                  {/* Conditional Checkbox Column */}
                  {selectable ? (
                    <th className='border-r-1 border-tableBorder w-12'>
                      <div className='flex items-center justify-center'>
                        <Checkbox checked={selectAll} value={selectAll} onClick={handleSelectAllChange} />
                      </div>
                    </th>
                  ) : null}

                  {/* Column Headers with Balanced Widths */}
                  <th className='p-10 border-r-1 border-tableBorder w-1/5'>
                    <div className='flex items-center justify-between text-16 font-500'>
                      {content['user_table_header_name'] || 'Name'}
                      <SeparateSortArrows
                        columnKey='name'
                        currentSortColumn={currentSortColumn}
                        sortOrder={sortOrder}
                        onSortClick={handleSortClick}
                      />
                    </div>
                  </th>

                  <th className='p-10 border-r-1 border-tableBorder w-1/5'>
                    <div className='flex items-center justify-between text-16 font-500'>
                      {content['user_table_header_type'] || 'UserName'}
                      <SeparateSortArrows
                        columnKey='username'
                        currentSortColumn={currentSortColumn}
                        sortOrder={sortOrder}
                        onSortClick={handleSortClick}
                      />
                    </div>
                  </th>

                  <th className='p-10 border-r-1 border-tableBorder w-1/5'>
                    <div className='flex items-center justify-between text-16 font-500'>
                      {content['user_table_header_created_at'] || 'Created On'}
                      <SeparateSortArrows
                        columnKey='created_at'
                        currentSortColumn={currentSortColumn}
                        sortOrder={sortOrder}
                        onSortClick={handleSortClick}
                      />
                    </div>
                  </th>

                  <th className='p-10 border-r-1 border-tableBorder w-1/5'>
                    <div className='flex items-center justify-between text-16 font-500'>
                      {content['user_table_header_updated_at'] || 'Last Updated On'}
                      <SeparateSortArrows
                        columnKey='updated_at'
                        currentSortColumn={currentSortColumn}
                        sortOrder={sortOrder}
                        onSortClick={handleSortClick}
                      />
                    </div>
                  </th>

                  {/* Conditional Action Column */}
                  {!selectable && (
                    <th className='p-10 border-r-1 border-tableBorder w-1/5'>
                      <div className='flex items-center justify-between text-16 font-500'>
                        {content['user_table_header_action'] || 'User Role'}
                        <SeparateSortArrows
                          columnKey='roles'
                          currentSortColumn={currentSortColumn}
                          sortOrder={sortOrder}
                          onSortClick={handleSortClick}
                        />
                      </div>
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className='divide-y'>
                {Array.isArray(paginatedData) && paginatedData.length ? (
                  paginatedData.map((source, index) => {
                    const isChecked = state?.selectedKnowledgeSource?.includes(source?._id);

                    return selectable ? (
                      <tr
                        key={index}
                        className={`${
                          isChecked
                            ? 'bg-tableSelectedRowBg border-tableSelectedRowBorder'
                            : 'hover:bg-gray-100 border-tableBorder'
                        } border-1`}
                      >
                        {/* Checkbox Column */}
                        <td className='border-r-1 border-tableBorder w-12'>
                          <div className='flex items-center justify-center'>
                            <Checkbox
                              value={selectAll || isChecked}
                              checked={selectAll || isChecked}
                              onClick={() => handleCheckboxClick(source?._id)}
                            />
                          </div>
                        </td>

                        {/* Name */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText cursor-pointer w-1/5'>
                          <div className='truncate' title={source?.name}>
                            {source?.name}
                          </div>
                        </td>

                        {/* Username */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText w-1/5'>
                          <div className='truncate' title={source?.username}>
                            {source?.username}
                          </div>
                        </td>

                        {/* Created At */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText w-1/5'>
                          <div className='truncate' title={formatEtcToGmt(source?.created_at)}>
                            {formatEtcToGmt(source?.created_at)}
                          </div>
                        </td>

                        {/* Updated At */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText w-1/5'>
                          <div className='truncate' title={formatEtcToGmt(source?.updated_at)}>
                            {formatEtcToGmt(source?.updated_at)}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={index} className='hover:bg-blue-100 border-1 border-tableBorder'>
                        {/* Name */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-500 text-tableText cursor-pointer w-1/5'>
                          <div className='truncate' title={source?.name}>
                            {source?.name}
                          </div>
                        </td>

                        {/* Username */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-500 text-tableText w-1/5'>
                          <div className='truncate' title={source?.username}>
                            {source?.username}
                          </div>
                        </td>

                        {/* Created At */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-500 text-tableText w-1/5'>
                          <div className='truncate' title={formatEtcToGmt(source?.created_at)}>
                            {formatEtcToGmt(source?.created_at)}
                          </div>
                        </td>

                        {/* Updated At */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-500 text-tableText w-1/5'>
                          <div className='truncate' title={formatEtcToGmt(source?.updated_at)}>
                            {formatEtcToGmt(source?.updated_at)}
                          </div>
                        </td>

                        {/* User Role */}
                        <td className='p-10 border-r-1 border-tableBorder text-14 font-500 text-tableText w-1/5'>
                          <div className='flex items-center justify-center'>
                            <MultipleSelectCheckmarks username={source.username} />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={selectable ? 5 : 5} className='text-center py-4 text-gray-500'>
                      No data available for this page.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Tablet Table View */}
          <div className='hidden md:block lg:hidden'>
            <table className='w-full relative border-1 border-tableBorder'>
              <thead className='border-1 border-tableBorder'>
                <tr className='bg-tableHeaderBg sticky top-0'>
                  {selectable && (
                    <th className='border-r-1 border-tableBorder w-12'>
                      <div className='flex items-center justify-center'>
                        <Checkbox checked={selectAll} value={selectAll} onClick={handleSelectAllChange} />
                      </div>
                    </th>
                  )}
                  <th className='p-8 border-r-1 border-tableBorder w-1/3'>
                    <div className='flex items-center justify-between text-14 font-500'>
                      {content['user_table_header_name'] || 'Name'}
                      <SeparateSortArrows
                        columnKey='name'
                        currentSortColumn={currentSortColumn}
                        sortOrder={sortOrder}
                        onSortClick={handleSortClick}
                      />
                    </div>
                  </th>
                  <th className='p-8 border-r-1 border-tableBorder w-1/3'>
                    <div className='flex items-center justify-between text-14 font-500'>
                      {content['user_table_header_type'] || 'UserName'}
                      <SeparateSortArrows
                        columnKey='username'
                        currentSortColumn={currentSortColumn}
                        sortOrder={sortOrder}
                        onSortClick={handleSortClick}
                      />
                    </div>
                  </th>
                  <th className='p-8 border-r-1 border-tableBorder w-1/3'>
                    <div className='flex items-center justify-between text-14 font-500'>
                      {content['user_table_header_created_at'] || 'Created On'}
                      <SeparateSortArrows
                        columnKey='created_at'
                        currentSortColumn={currentSortColumn}
                        sortOrder={sortOrder}
                        onSortClick={handleSortClick}
                      />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y'>
                {Array.isArray(paginatedData) && paginatedData.length ? (
                  paginatedData.map((source, index) => {
                    const isChecked = state?.selectedKnowledgeSource?.includes(source?._id);
                    return (
                      <tr
                        key={index}
                        className={`${
                          isChecked
                            ? 'bg-tableSelectedRowBg border-tableSelectedRowBorder'
                            : 'hover:bg-gray-100 border-tableBorder'
                        } border-1`}
                      >
                        {selectable && (
                          <td className='border-r-1 border-tableBorder w-12'>
                            <div className='flex items-center justify-center'>
                              <Checkbox
                                value={selectAll || isChecked}
                                checked={selectAll || isChecked}
                                onClick={() => handleCheckboxClick(source?._id)}
                              />
                            </div>
                          </td>
                        )}
                        <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/3'>
                          <div className='truncate' title={source?.name}>
                            {source?.name}
                          </div>
                        </td>
                        <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/3'>
                          <div className='truncate' title={source?.username}>
                            {source?.username}
                          </div>
                        </td>
                        <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/3'>
                          <div className='truncate' title={formatEtcToGmt(source?.created_at)}>
                            {formatEtcToGmt(source?.created_at)}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={selectable ? 4 : 3} className='text-center py-4 text-gray-500'>
                      No data available for this page.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className='md:hidden'>
            <div className='space-y-4'>
              {Array.isArray(paginatedData) && paginatedData.length ? (
                paginatedData.map((item, index) => (
                  <MobileCardView key={index} item={item} index={index} />
                ))
              ) : (
                <div className='text-center py-8 text-gray-500'>
                  No data available for this page.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Pagination Component */}
      <PaginationComponent
        data={sortedData}
        itemsPerPage={rowsPerPage}
        currentPage={page}
        onPageChange={page => setPage(page)}
        onItemsPerPageChange={count => {
          setRowsPerPage(count);
          setPage(1); // reset to first page
        }}
      />
    </div>
  );
};

export default UserDetailsTable;
