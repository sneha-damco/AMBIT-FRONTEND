import React from 'react';
import Compare from './compare/Compare';


import { UseAppCreationReturnType } from '@app-types/types';
import Button from '@components/ui/Button';

interface IConfigureWizardProps {
  controller: UseAppCreationReturnType;
}

const ConfigureLLM: React.FC<IConfigureWizardProps> = ({ controller }) => {
  const { handleCancelOperation, postApplication } = controller;

  return (
    <div>
      <div
        className={`w-full flex flex-col min-h-[400px] bg-white border my-6 border-borderGray rounded-md p-4 sm:p-8 lg:p-20 pt-14 space-y-3.5 h-auto`}
      >
        <div>
          <Compare controller={controller} />
        </div>

        <div className='flex flex-col sm:flex-row items-center justify-end space-y-2 sm:space-y-0 sm:space-x-4 text-14x'>
          <Button
            title='Cancel'
            onClick={handleCancelOperation}
            className='w-full sm:w-auto bg-[#004A8F] hover:bg-[#3862A0] text-white'
          />
          <Button title='Save' onClick={postApplication} className='w-full sm:w-auto bg-[#004A8F] hover:bg-[#3862A0]' />
        </div>
      </div>
    </div>
  );
};

export default ConfigureLLM;
