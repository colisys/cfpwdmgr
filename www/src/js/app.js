import { createApp } from 'vue';
import Framework7 from 'framework7/lite-bundle';
import Framework7Vue, { f7, registerComponents } from 'framework7-vue/bundle';

import 'framework7/css/bundle';
import '../css/icons.css';
import '../css/app.less';

import App from '../components/app.vue';
import { i18n } from './i18n';

Framework7.use(Framework7Vue);

const app = createApp(App);
registerComponents(app);
app.use(i18n);
app.mount('#app');
