import manifest from './style.json';import {mapView} from '../map-view';import type {StylePack} from '../../render/contract';
export default {manifest,async mount(el,w,o){return mapView(el,w,o,false)}} satisfies StylePack;
