import { DataSource, DataSourceOptions } from 'typeorm';
import { getDataFromJsonFile } from 'common/utils/fileUtils';
import { configData } from 'config/config';

const environment = process.env.NODE_ENV || 'local';
// const configuration = getDataFromJsonFile('src/config/config.json');

export const dataSourceOptions: DataSourceOptions = {
  ...configData[environment],
};
const dataSource = new DataSource(dataSourceOptions);
dataSource.initialize();
export default dataSource;
