import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import Wrapper from '../Wrappers/ParametersForm';
import { handleChange, trainData } from '../features/estimationData/estimationDataSlice';
import FormRow from './FormRow';
import MultiSelectDropdown from './multiselectDropdown';
import { toast } from 'react-toastify';

const TrainingForm = () => {
    const {n_estimators,max_depth,loss, learning_rate,criterion  ,selectedInputHeaders, selectedOutputHeaders, isTraining } = useSelector((store) => store.estimationData)
    const dispatch = useDispatch();
    const [csvFile, setCSVFile] = useState(null)
    const [csvData, setCSVData] = useState([]);
    const [headersList, setHeadersList] = useState([]);
    const handleDropdownChange = (targetList,headers) => {
        dispatch(handleChange({ name: targetList, value: headers }))
    };
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        setCSVFile(file);
        console.log(file)
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const csvText = e.target.result;
                setCSVData(csvText);
                const lines = csvText.split("\n");
                const headers = lines[0].split(",");
                setHeadersList(headers)
            };

            reader.readAsText(file);
        }

    }
    const parseCSV = (csvText, type) => {
        if (csvText.length === 0) {
            return;
        }
        const lines = csvText.split("\n");
        const headers = lines[0].split(",");
        const parsedData = [];
        const startIndex = type === 'Head' ? 1 : Math.max(1, lines.length - 11);
        const endIndex = type === 'Head' ? Math.min(11, lines.length) : lines.length;
        for (let i = startIndex; i < endIndex; i++) {
            const currentLine = lines[i].split(",");

            if (currentLine.length === headers.length) {
                const row = {};
                for (let j = 0; j < headers.length; j++) {
                    row[headers[j].trim()] = currentLine[j].trim();
                }
                parsedData.push(row);
            }
        }
        dispatch(handleChange({ name: 'parsedData', value: parsedData }))
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selectedInputHeaders.length || !selectedOutputHeaders.length || !csvFile || !n_estimators || !max_depth || !loss || !learning_rate || !criterion) {
            toast.error('Please enter all parameters')
            return;
        }
        const formData = new FormData();
        formData.append('n_estimators', n_estimators);
        formData.append('max_depth', max_depth);
        formData.append('loss', loss);
        formData.append('learning_rate', learning_rate);
        formData.append('criterion', criterion);
        formData.append('selectedInputHeaders', selectedInputHeaders);
        formData.append('selectedOutputHeaders', selectedOutputHeaders);
        formData.append('csvData', csvFile);
        dispatch(trainData(formData))
    }
    const handleInput = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        dispatch(handleChange({  name, value }))
    };
    return (
        <Wrapper>
            <form className='form form-row'>
                <h3>Training Data</h3>
                <FormRow name='CSV File' type='file' handleChange={handleFileChange} acceptFormat='.csv' />
                <div className="btn-container ">
                    <button type="button" className="btn" onClick={() => parseCSV(csvData, 'Head')} >Head</button>
                    <button type="button" className="btn" onClick={() => parseCSV(csvData, 'Tail')}>Tail</button>
                </div>
                <div className="form-center">
                    <MultiSelectDropdown
                        name= "Input Parameters"
                        options={headersList}
                        targetList= {'selectedInputHeaders'}
                        onChange={handleDropdownChange}
                    />
                    <MultiSelectDropdown
                        name= "Output Parameters"
                        options={headersList}
                        targetList= {'selectedOutputHeaders'}
                        onChange={handleDropdownChange}
                    />
                    <FormRow
                        type='number'
                        name='n_estimators'
                        value={n_estimators}
                        handleChange={handleInput}
                    />
                    <FormRow
                        type='number'
                        name='max_depth'
                        value={max_depth}
                        handleChange={handleInput}
                    />
                    <FormRow
                        type='text'
                        name='loss'
                        value={loss}
                        handleChange={handleInput}
                    />
                    <FormRow
                        type='number'
                        name='learning_rate'
                        value={learning_rate}
                        handleChange={handleInput}
                    />
                    <FormRow
                        type='text'
                        name='criterion'
                        value={criterion}
                        handleChange={handleInput}
                    />
                </div>
                <button type='submit' className='btn btn-block' onClick={handleSubmit}>
                    {isTraining ? 'Training ...' : 'Train'}
                </button>
            </form>
        </Wrapper>
    )
}

export default TrainingForm