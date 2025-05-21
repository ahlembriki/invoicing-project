import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';


interface FileInputProps {
  onFileChange: (file: File) => void;
  className?: string;
}

const FileInput = ({ onFileChange, }: FileInputProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState('');
  const { t: tCommon, ready: commonReady } = useTranslation('common');


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileChange(file);
      setFileName(file.name);
    }
  };

  return (
    <div className="flex items-center gap-2 m-1">
      {/* Input hidden */}
      <input
        type="file"
        accept="application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleFileChange}
        ref={fileInputRef}
        className="hidden"
        id="file-upload"
      />

      {/* Custom button */}
      <label
        htmlFor="file-upload"
        className="cursor-pointer inline-block px-3 py-1 bg-slate-950 text-slate-50 hover:bg-slate-900/90 dark:bg-gray-50 dark:text-slate-900 dark:hover:bg-slate-50/90 rounded"
      >
        {tCommon('files.chose_file')}
      </label>

      {/* Display filename if exists */}
      {fileName && (
        <span className="text-md text-slate-700 dark:text-slate-200 truncate max-w-[200px]">
          {fileName}
        </span>
      )}
    </div>
  );
};

export default FileInput;