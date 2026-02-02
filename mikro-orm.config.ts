import dotenv from 'dotenv';
import { AppConfigService } from './src/app-core/services/app-config.service';
import { ormConfig } from './src/database/utils/orm-config';

dotenv.config();

export default ormConfig(new AppConfigService());
