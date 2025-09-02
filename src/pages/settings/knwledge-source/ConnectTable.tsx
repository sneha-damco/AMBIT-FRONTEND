import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { bindActionCreators } from 'redux';
import { actionCreators } from '@store/index';
import { Checkbox } from '@mui/material';
import { UseAppCreationReturnType } from '../../../types/types';
import { convertBytestoMegaBytes } from '@utils/functions';
import DelModal from '@components/modals/delete-modal/DelModal';
import RefreshIcon from '@assets/svg/RefreshIcon';
import { formatEtcToGmt } from '@utils/formatGmtToEtc';
import PaginationComponent from '@pages/settings/pagination';

interface IConnectTableProps {
  sortedData: any[];
  editable?: boolean;
  selectable?: boolean;
  handleSortClick: (columnKey: string) => void;
  controller: UseAppCreationReturnType;
  currentSortColumn: string | null;
  sortOrder: string;
}
interface IRefreshSettings {
  refresh_frequency: string;
  date?: string;
  time: string;
  day?: string;
}

interface ISourceInfo {
  url?: string;
  host?: string;
  username?: string;
  password?: string;
  database_type?: string;
  port_number?: number;
  database_name?: string;
  cloud_type?: string;
  cloud_service_type?: string;
  access_key_id?: string;
  secret_access_key?: string;
  folder_path?: string;
  sas?: string;
  storage_account_name?: string;
  mail_server?: string;
  file?: string;
}

enum StatusEnum {
  COMPLETE = 'completed',
  PENDING = 'pending',
  UNSUCCESSFUL = 'unsuccessful',
}

interface ISourceData {
  client_id: number;
  id: string;
  source_name: string;
  source_type: string;
  source_description: string;
  overall_status: StatusEnum;
  created_at: string;
  updated_at: string;
  size: string;
  refreshSettings: IRefreshSettings;
  source_info: ISourceInfo;
}
const ConnectTable: React.FC<IConnectTableProps> = ({
  sortedData,
  selectable,
  handleSortClick,
  controller,
  currentSortColumn,
  sortOrder,
}) => {
  const dispatch = useDispatch();
  const { content = {} } = useSelector((s: any) => s?.content || {});

  const { updateSourceStatusInfo, refreshSourceEmbed, getSelectedSourceInfo, removeSource } = bindActionCreators(
    actionCreators,
    dispatch
  );

  const { sourceData } = useSelector((state: any) => state.connect);

  const [selectAll, setSelectAll] = useState(false);

  const [sourceToDeleteId, setSourceToDeleteId] = useState('');

  const { state, setState } = controller;

  const handleSelectAllChange = () => {
    setSelectAll(!selectAll);
    const _sortedData = structuredClone(sortedData ?? []);
    const _allRows = selectAll
      ? []
      : _sortedData?.map((x: any) => x.overall_status === 'completed' && x?._id).filter((x: any) => x !== false);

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

  const handleStatusClick = (sourceId: string, sourceName: string, currentStatus: string) => {
    const data = {
      sourceId,
      sourceName,
      currentStatus,
    };
    updateSourceStatusInfo(data);
    getSelectedSourceInfo(sourceId);
  };
  const [isLoading, setIsLoading] = useState(true);

  const [page, setPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);

  const paginatedData = React.useMemo(() => {
    // Ensure sortedData is an array
    if (!Array.isArray(sortedData)) {
      return [];
    }
    
    const startIndex = (page - 1) * rowsPerPage;
    if (startIndex >= sortedData.length && page !== 1) {
      setPage(1);
      return sortedData.slice(0, rowsPerPage);
    }
    return sortedData.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedData, page, rowsPerPage]);

  useEffect(() => {
    if (sortedData?.length) {
      setIsLoading(false);
    }
  }, [sortedData]);

  // Custom Separate Sort Arrows Component
  const SeparateSortArrows: React.FC<{
    columnKey: string;
    currentSortColumn: string | null;
    sortOrder: string;
    onSortClick: (columnKey: string) => void;
  }> = ({ columnKey, currentSortColumn, sortOrder, onSortClick }) => {
    const isActive = currentSortColumn === columnKey;
    const isAscending = sortOrder === 'asc';

    // Determine arrow colors based on state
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
        // If already ascending, switch to descending
        onSortClick(columnKey);
      } else {
        // Set to ascending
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

  // Enhanced sort click handler with error handling
  const handleSortClickWithErrorHandling = (columnKey: string) => {
    try {
      if (!columnKey || typeof columnKey !== 'string') {
        console.warn('Invalid column key provided for sorting');
        return;
      }

      if (typeof handleSortClick !== 'function') {
        console.error('handleSortClick is not a function');
        return;
      }

      handleSortClick(columnKey);
    } catch (error) {
      console.error('Error in sort click handler:', error);
    }
  };

  // Validate props
  const validCurrentSortColumn = currentSortColumn && typeof currentSortColumn === 'string' ? currentSortColumn : null;
  const validSortOrder = sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : 'asc';

  // Mobile card view component
  const MobileCardView = ({ item, index }: { item: any; index: number }) => {
    const isChecked = state?.selectedKnowledgeSource?.includes(item?.id);
    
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
               onClick={() => handleCheckboxClick(item?.id)}
             />
          </div>
        )}
        
        <div className='space-y-3'>
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Source Name</span>
            <span className='text-sm font-medium text-gray-900 truncate' title={item?.source_name}>
              {item?.source_name}
            </span>
          </div>
          
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Source Type</span>
            <span className='text-sm text-gray-700 truncate' title={item?.source_type}>
              {item?.source_type}
            </span>
          </div>
          
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Status</span>
            <span className={`text-sm px-2 py-1 rounded-full inline-block w-fit ${
              item?.overall_status === 'completed' ? 'bg-green-100 text-green-800' :
              item?.overall_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {item?.overall_status}
            </span>
          </div>
          
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Created On</span>
            <span className='text-sm text-gray-700' title={formatEtcToGmt(item?.created_at)}>
              {formatEtcToGmt(item?.created_at)}
            </span>
          </div>
          
          <div className='flex flex-col'>
            <span className='text-xs font-medium text-gray-500 uppercase tracking-wide'>Size</span>
            <span className='text-sm text-gray-700'>
              {convertBytestoMegaBytes(item?.size)}
            </span>
          </div>
          
          <div className='flex justify-end'>
            <div
              onClick={() => {
                if (item?.overall_status === 'completed') {
                  refreshSourceEmbed(item?.id);
                }
              }}
              className={`p-2 w-8 h-8 flex items-center justify-center rounded-md border ${
                item?.overall_status === 'completed'
                  ? 'cursor-pointer bg-blue-100 hover:bg-blue-200 border-blue-300'
                  : 'bg-gray-100 cursor-not-allowed border-gray-300'
              }`}
            >
              <RefreshIcon className='fill-blue-600' />
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className='px-1 flex-gsource flex-1 max-h-full overflow-y-auto overflow-x-auto scrollbar-thin scrollbar-thumb-bgLightestBlue scrollbar-track-lightBlue scrollbar-track-rounded-lg scrollbar-thumb-rounded-lg'>
      {isLoading ? (
        <div className='flex items-center justify-center min-h-[400px] bg-white'>
          <div className='animate-spin rounded-full h-16 w-16 border-b-2 border-blue-700'></div>
        </div>
      ) : (
        <>
                     {Array.isArray(sortedData) && sortedData?.length ? (
            <>
              {Array.isArray(sortedData) && sortedData.length ? (
                <>
                  {/* Desktop Table View */}
                  <div className='hidden lg:block'>
                    <table className='w-full relative border-1 border-tableBorder'>
                    <thead className='border-1 border-tableBorder'>
                      <tr className='bg-tableHeaderBg sticky top-0'>
                        {/* enable */}
                        {selectable !== null && selectable ? (
                          <>
                            <th className='border-r-1 border-tableBorder w-10'>
                              {/* Checkbox for select all */}
                              <div className='flex items-center justify-center'>
                                <Checkbox checked={selectAll} value={selectAll} onClick={handleSelectAllChange} />
                              </div>
                            </th>
                          </>
                        ) : (
                          <></>
                        )}

                        {/* Name Column */}
                        <th className='p-10 border-r-1 border-tableBorder w-28'>
                          <div className='flex items-center justify-between text-16 font-500'>
                            {content['table_header_name'] || 'Name'}
                            <SeparateSortArrows
                              columnKey='source_name'
                              currentSortColumn={validCurrentSortColumn}
                              sortOrder={validSortOrder}
                              onSortClick={handleSortClickWithErrorHandling}
                            />
                          </div>
                        </th>

                        {/* Type Column */}
                        <th className='p-10 border-r-1 border-tableBorder w-24'>
                          <div className='flex items-center justify-between text-16 font-500'>
                            {content['table_header_type'] || 'Type'}
                            <SeparateSortArrows
                              columnKey='source_type'
                              currentSortColumn={validCurrentSortColumn}
                              sortOrder={validSortOrder}
                              onSortClick={handleSortClickWithErrorHandling}
                            />
                          </div>
                        </th>

                        {/* Status Column */}
                        {selectable === null || !selectable ? (
                          <>
                            <th className='p-10 border-r-1 border-tableBorder w-24'>
                              <div className='flex items-center justify-between text-16 font-500'>
                                {content['table_header_status'] || 'Status'}
                                <SeparateSortArrows
                                  columnKey='overall_status'
                                  currentSortColumn={validCurrentSortColumn}
                                  sortOrder={validSortOrder}
                                  onSortClick={handleSortClickWithErrorHandling}
                                />
                              </div>
                            </th>
                          </>
                        ) : (
                          <></>
                        )}

                        {/* Created On Column */}
                        <th className='p-10 border-r-1 border-tableBorder w-40'>
                          <div className='flex items-center justify-between text-16 font-500'>
                            {content['table_header_created_on'] || 'Created On'}
                            <SeparateSortArrows
                              columnKey='created_at'
                              currentSortColumn={validCurrentSortColumn}
                              sortOrder={validSortOrder}
                              onSortClick={handleSortClickWithErrorHandling}
                            />
                          </div>
                        </th>

                        {/* Updated On Column */}
                        <th className='p-10 border-r-1 border-tableBorder w-40'>
                          <div className='flex items-center justify-between text-16 font-500'>
                            {content['table_header_last_updated_on'] || 'Last Updated On'}
                            <SeparateSortArrows
                              columnKey='updated_at'
                              currentSortColumn={validCurrentSortColumn}
                              sortOrder={validSortOrder}
                              onSortClick={handleSortClickWithErrorHandling}
                            />
                          </div>
                        </th>

                        {/* Size Column */}
                        <th className='p-10 border-r-1 border-tableBorder w-20'>
                          <div className='flex items-center justify-between text-16 font-500'>
                            {content['table_header_size'] || 'Size'}
                            <SeparateSortArrows
                              columnKey='size'
                              currentSortColumn={validCurrentSortColumn}
                              sortOrder={validSortOrder}
                              onSortClick={handleSortClickWithErrorHandling}
                            />
                          </div>
                        </th>

                        {/* Action Column */}
                        {selectable === null || !selectable ? (
                          <>
                            <th className='p-10 border-r-1 border-tableBorder w-20 font-normal'>
                              {content['table_header_action'] || 'Action'}
                            </th>
                          </>
                        ) : (
                          <></>
                        )}
                      </tr>
                    </thead>

                    <tbody className='divide-y'>
                      {Array.isArray(sortedData) &&
                        sortedData.map((source: ISourceData, index) => {
                          const isChecked = state?.selectedKnowledgeSource?.includes(source?.id);

                          return selectable !== null && selectable ? (
                            source?.overall_status === 'completed' && (
                              <tr
                                key={index}
                                className={`${
                                  isChecked
                                    ? 'bg-tableSelectedRowBg border-tableSelectedRowBorder'
                                    : 'hover:bg-gray-100 border-tableBorder'
                                } border-1`}
                              >
                                <td className='border-r-1 border-tableBorder'>
                                  <div className='flex items-center justify-center'>
                                    <Checkbox
                                      className='text-center'
                                      value={selectAll || isChecked}
                                      checked={selectAll || isChecked}
                                      onClick={() => handleCheckboxClick(source?.id)}
                                    />
                                  </div>
                                </td>

                                {/* Name Column - Reduced width */}
                                <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText cursor-pointer w-24'>
                                  <div className='truncate' title={source?.source_name}>
                                    {source?.source_name}
                                  </div>
                                </td>

                                <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                  {source?.source_type}
                                </td>

                                {selectable === null || !selectable ? (
                                  <>
                                    <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                      {/* Status needs seperate component */}
                                      <div
                                        className={`text-14 capitalize text-center p-4 md:py-4 md:px-8  text-stone-500 font-semibold rounded-full cursor-pointer ${
                                          source?.overall_status === StatusEnum?.COMPLETE
                                            ? 'bg-statusCompleted'
                                            : source?.overall_status === StatusEnum?.PENDING
                                              ? 'bg-statusPending'
                                              : source?.overall_status === StatusEnum?.UNSUCCESSFUL
                                                ? 'bg-statusUnsuccessful'
                                                : 'bg-black'
                                        }`}
                                        onClick={() =>
                                          handleStatusClick(source?.id, source?.source_name, source?.overall_status)
                                        }
                                      >
                                        {source?.overall_status}
                                      </div>
                                    </td>
                                  </>
                                ) : (
                                  <></>
                                )}

                                <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                  {' '}
                                  {formatEtcToGmt(source?.created_at)}
                                </td>

                                <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                  {' '}
                                  {formatEtcToGmt(source?.updated_at)}
                                </td>

                                <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                  {' '}
                                  {convertBytestoMegaBytes(source?.size)}
                                </td>
                              </tr>
                            )
                          ) : (
                            <tr key={index} className='hover:bg-blue-100 border-1 border-tableBorder'>
                              {/* Name Column - Reduced width */}
                              <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText cursor-pointer w-24'>
                                <div className='truncate' title={source?.source_name}>
                                  {source?.source_name}
                                </div>
                              </td>

                              <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                {source?.source_type}
                              </td>

                              {selectable === null || !selectable ? (
                                <>
                                  <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                    {/* Status needs seperate component */}
                                    <div
                                      className={`text-14 capitalize text-center p-2 text-white font-semibold rounded-full cursor-pointer ${
                                        source?.overall_status === StatusEnum?.COMPLETE
                                          ? 'bg-statusCompleted'
                                          : source?.overall_status === StatusEnum?.PENDING
                                            ? 'bg-statusPending'
                                            : source?.overall_status === StatusEnum?.UNSUCCESSFUL
                                              ? 'bg-statusUnsuccessful'
                                              : 'bg-black'
                                      }`}
                                      onClick={() =>
                                        handleStatusClick(source?.id, source?.source_name, source?.overall_status)
                                      }
                                    >
                                      {source?.overall_status}
                                    </div>
                                  </td>
                                </>
                              ) : (
                                <></>
                              )}

                              <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                {' '}
                                {formatEtcToGmt(source?.created_at)}
                              </td>

                              <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                {' '}
                                {formatEtcToGmt(source?.updated_at)}
                              </td>

                              <td className='p-10 border-r-1 border-tableBorder text-14 font-400 text-tableText'>
                                {' '}
                                {convertBytestoMegaBytes(source?.size)}
                              </td>

                              <td className='p-10 border-x-1 border-tableBorder text-14 font-400 text-tableText'>
                                <div className='flex items-center justify-center gap-16 '>
                                  <div
                                    onClick={() => {
                                      if (source?.overall_status === StatusEnum?.COMPLETE) {
                                        refreshSourceEmbed(source?.id);
                                      }
                                    }}
                                    className={`p-0.5 w-6 h-6 flex items-center justify-center rounded-md border group
        ${
          source?.overall_status === StatusEnum?.COMPLETE
            ? 'cursor-pointer bg-lightBlue hover:bg-baseDarkBlue border-borderLightestBlue hover:border-baseDarkBlue'
            : 'bg-grey cursor-not-allowed border-disabledGreyBtn'
        }`}
                                  >
                                    <RefreshIcon className='fill-btnPrimary group-hover:fill-white hover:fill-white' />
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                  </div>

                  {/* Tablet Table View */}
                  <div className='hidden md:block lg:hidden'>
                    <table className='w-full relative border-1 border-tableBorder'>
                      <thead className='border-1 border-tableBorder'>
                        <tr className='bg-tableHeaderBg sticky top-0'>
                          {selectable !== null && selectable && (
                            <th className='border-r-1 border-tableBorder w-10'>
                              <div className='flex items-center justify-center'>
                                <Checkbox checked={selectAll} value={selectAll} onClick={handleSelectAllChange} />
                              </div>
                            </th>
                          )}
                          <th className='p-8 border-r-1 border-tableBorder w-1/5'>
                            <div className='flex items-center justify-between text-14 font-500'>
                              {content['table_header_name'] || 'Name'}
                              <SeparateSortArrows
                                columnKey='source_name'
                                currentSortColumn={validCurrentSortColumn}
                                sortOrder={validSortOrder}
                                onSortClick={handleSortClickWithErrorHandling}
                              />
                            </div>
                          </th>
                          <th className='p-8 border-r-1 border-tableBorder w-1/5'>
                            <div className='flex items-center justify-between text-14 font-500'>
                              {content['table_header_type'] || 'Type'}
                              <SeparateSortArrows
                                columnKey='source_type'
                                currentSortColumn={validCurrentSortColumn}
                                sortOrder={validSortOrder}
                                onSortClick={handleSortClickWithErrorHandling}
                              />
                            </div>
                          </th>
                          {selectable === null || !selectable && (
                            <th className='p-8 border-r-1 border-tableBorder w-1/5'>
                              <div className='flex items-center justify-between text-14 font-500'>
                                {content['table_header_status'] || 'Status'}
                                <SeparateSortArrows
                                  columnKey='overall_status'
                                  currentSortColumn={validCurrentSortColumn}
                                  sortOrder={validSortOrder}
                                  onSortClick={handleSortClickWithErrorHandling}
                                />
                              </div>
                            </th>
                          )}
                          <th className='p-8 border-r-1 border-tableBorder w-1/5'>
                            <div className='flex items-center justify-between text-14 font-500'>
                              {content['table_header_created_on'] || 'Created On'}
                              <SeparateSortArrows
                                columnKey='created_at'
                                currentSortColumn={validCurrentSortColumn}
                                sortOrder={validSortOrder}
                                onSortClick={handleSortClickWithErrorHandling}
                              />
                            </div>
                          </th>
                          {selectable === null || !selectable && (
                            <th className='p-8 border-r-1 border-tableBorder w-1/5'>
                              <div className='flex items-center justify-between text-14 font-500'>
                                {content['table_header_action'] || 'Action'}
                              </div>
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className='divide-y'>
                        {paginatedData.map((source, index) => {
                          const isChecked = state?.selectedKnowledgeSource?.includes(source?.id);
                          return (
                            <tr
                              key={index}
                              className={`${
                                isChecked
                                  ? 'bg-tableSelectedRowBg border-tableSelectedRowBorder'
                                  : 'hover:bg-gray-100 border-tableBorder'
                              } border-1`}
                            >
                              {selectable !== null && selectable && (
                                <td className='border-r-1 border-tableBorder w-10'>
                                  <div className='flex items-center justify-center'>
                                    <Checkbox
                                      value={selectAll || isChecked}
                                      checked={selectAll || isChecked}
                                      onClick={() => handleCheckboxClick(source?.id)}
                                    />
                                  </div>
                                </td>
                              )}
                              <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/5'>
                                <div className='truncate' title={source?.source_name}>
                                  {source?.source_name}
                                </div>
                              </td>
                              <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/5'>
                                <div className='truncate' title={source?.source_type}>
                                  {source?.source_type}
                                </div>
                              </td>
                              {selectable === null || !selectable && (
                                <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/5'>
                                  <div
                                    className={`text-12 capitalize text-center p-2 text-white font-semibold rounded-full ${
                                      source?.overall_status === StatusEnum?.COMPLETE
                                        ? 'bg-statusCompleted'
                                        : source?.overall_status === StatusEnum?.PENDING
                                          ? 'bg-statusPending'
                                          : source?.overall_status === StatusEnum?.UNSUCCESSFUL
                                            ? 'bg-statusUnsuccessful'
                                            : 'bg-black'
                                    }`}
                                  >
                                    {source?.overall_status}
                                  </div>
                                </td>
                              )}
                              <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/5'>
                                <div className='truncate' title={formatEtcToGmt(source?.created_at)}>
                                  {formatEtcToGmt(source?.created_at)}
                                </div>
                              </td>
                              {selectable === null || !selectable && (
                                <td className='p-8 border-r-1 border-tableBorder text-13 font-400 text-tableText w-1/5'>
                                  <div className='flex items-center justify-center'>
                                    <div
                                      onClick={() => {
                                        if (source?.overall_status === StatusEnum?.COMPLETE) {
                                          refreshSourceEmbed(source?.id);
                                        }
                                      }}
                                      className={`p-1 w-6 h-6 flex items-center justify-center rounded-md border ${
                                        source?.overall_status === StatusEnum?.COMPLETE
                                          ? 'cursor-pointer bg-lightBlue hover:bg-baseDarkBlue border-borderLightestBlue'
                                          : 'bg-grey cursor-not-allowed border-disabledGreyBtn'
                                      }`}
                                    >
                                      <RefreshIcon className='fill-btnPrimary' />
                                    </div>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className='md:hidden'>
                    <div className='space-y-4'>
                      {paginatedData.map((item, index) => (
                        <MobileCardView key={index} item={item} index={index} />
                      ))}
                    </div>
                  </div>

                  <DelModal id={sourceToDeleteId} deleteFun={removeSource} />
                </>
              ) : (
                <div className='w-full h-full flex items-center justify-center'>
                  <p>{content?.['no_match_found_with_search_query'] || 'No matches found'}</p>
                </div>
              )}
            </>
          ) : (
            <div className='w-full h-full flex items-center justify-center'>
              <p className='font-bold'>{content?.['empty_table'] || 'No data available'}</p>
            </div>
          )}
        </>
      )}
             <PaginationComponent
         data={Array.isArray(sortedData) ? sortedData : []}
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

export default ConnectTable;
