import useAppCreation from '@hooks/useAppCreation';
import { ProgressStepsEnum } from '@constants/enumConstants';
import { useSelector } from 'react-redux';
import ConfigureLLM from './ConfigureLLM';

const AppLibrary = () => {
  const controller = useAppCreation();

  const { content } = useSelector((s: any) => s?.content);

  if (controller?.state?.progressStep !== ProgressStepsEnum.APP_LIBRARY) {
    return <ConfigureLLM controller={controller} />;
  }

  return (
    <div className='space-y-2 flex flex-col p-8'>
      <div className='flex flex-col '>
        <div className='flex items-center justify-between mt-4 ml-4 '>
          <h4 className='text-22 font-700 tracking-wide text-pageHeader'>{content['application_library']}</h4>
        </div>
        <ConfigureLLM controller={controller} />
      </div>
    </div>
  );
};

export default AppLibrary;
