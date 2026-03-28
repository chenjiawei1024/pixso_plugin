import htmlFeature from './html.js';
import vueFeature from './vue.js';
import echartFeature from './echart.js';

export const features = [htmlFeature, vueFeature, echartFeature];

export const defaultFeatures = features.filter(feature => feature.type === 'default');
