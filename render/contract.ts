export type Point = {x:number;z:number};
export type NodePoint = Point & {id:string;survey?:Point;role?:string;cues?:string[]};
export type Landmark = Point & {id:string;arrival:string;district:string};
export type Site = Landmark & {scale:number;angle:number;halfWidth:number;halfDepth:number;apron:number;context?:string;kind:'court'|'island'|'gate'|'street'|'bridge'|'shore'};
export type OpenSpace={id:string;kind:string;points:Point[]};
export type StreetSign={origin:string;destination:string;via:string;vi:string;en:string};
export type World = {directions?:StreetSign[];layoutVersion?:number;openSpaces?:OpenSpace[];nodes:NodePoint[];edges:{a:string;b:string;meters:number;surface?:string;crossing?:string;name?:string;radius?:number;sidewalkWidth?:number;district?:string}[];landmarks:Landmark[];spawn:string;sites?:Site[];waters:{id:string;points:Point[];holes?:Point[][]}[]};
export type Lang = 'vi'|'en';
export type Pair = Record<Lang,string>;
export type Fact = {id:string;name:Pair;tagline:Pair;body:Pair;background?:Pair;wow:Pair;history?:Pair & {date:string};milestones?:(Pair & {date:string;claim:string})[];coords:{lat:number;lon:number;coordsSource:string};claims:{id:string;sources:{title:string;publisher:string;url:string}[]}[]};
export type Courtyard={center:Point;halfWidth:number;halfDepth:number;angle?:number};
export type Alley={a:Point;b:Point;radius:number};
export type LaneLot=Point & {angle:number;size:number;variant:number};
export type ViewMode='street'|'high'|'reverse'|'shoulder'|'first';
export type StreetRide='taxi'|'motorbike'|'cyclo';
export type RideMode=StreetRide|'ufo'|null;
export type Daylight='morning'|'afternoon'|'night';
export type GardenScene=Point & {kind:'chess'|'flowers'|'pets'|'reading'|'picnic'|'guitar'|'photo';near:string;radius:number;angle:number};
export interface StreetSurface {
 readonly gardenScenes?:readonly GardenScene[];
 readonly placements:readonly (Point & {key:string;rot:number;size:number;y?:number;footprint?:{halfWidth:number;halfDepth:number}})[];
 travel(p:Point):'foot'|'boat'|null;
 readonly alleys:readonly Alley[];
 readonly laneLots:readonly LaneLot[];
 readonly courtyards:readonly Courtyard[];
 readonly entranceWalks?:readonly Courtyard[];
 readonly fixtures:readonly (Point & {key:string;angle:number;scale:number;radius:number})[];
 readonly segments:readonly {a:NodePoint;b:NodePoint;radius:number;sidewalkWidth:number;carriageway?:boolean;promenade:boolean;bridge?:boolean;crossing?:string;name?:string;district?:string}[];
 isSidewalk?(p:Point):boolean;
 contains(p:Point):boolean;
 isWater(p:Point):boolean;
}
export type MountOpts = {onPick:(id:string)=>void;onGroundPick:(point:Point)=>boolean;surface:StreetSurface;reducedMotion:boolean;onSound?:(kind:'fold'|'stamp'|'horn'|'step')=>void};
export type StyleManifest = {name:string;version:string;adapterVersion:number;implemented:string[];degraded?:string[]};
export interface StylePack {manifest:StyleManifest;mount(container:HTMLElement,world:World,opts:MountOpts):Promise<StyleInstance>}
export interface StyleInstance {
 setHero(pos:Point,heading:number,state:'idle'|'walk'):void;
 setCameraTarget(pos:Point,opts?:{snap?:boolean;zoom?:number}):void;
 placeMarker(id:string,kind:'landmark'|'visited'|'target'):void;
 showGuide(path:Point[],mode:'arrow'|'trail'|'both'):void;
 clearGuide():void; resize(w:number,h:number,dpr:number):void; screenshotHook(name:string):Promise<Blob>; dispose():void;
 setDaylight?(phase:Daylight):void;
 inspectLandmark?(id:string|null,yaw?:number,pitch?:number,zoom?:number):void;
 setArrivalFocus?(id:string|null):void;
 setView?(view:ViewMode):void;
 turnView?(radians:number,manual:boolean):void;
 setRide?(kind:RideMode,progress?:number):void;
 nearbySpeaker?(position:Point):{anchor:(listener:Point)=>Point|null;kind:SpeakerKind}|null;
 setZoom?(value:number):void;
 setLowPower?(enabled:boolean):void;
 setPaused?(paused:boolean):void;
 /** World direction for movement towards the top of the screen. Defaults to north. */
 screenUp?():Point;
 bearing?():number; restoreBearing?(radians:number):void;
 projectGround?(pos:Point):Point;
 heroLabelAnchor?():Point;
 setFootTarget?(position:Point|null):void;
}
export type SpeakerKind='chess'|'flowers'|'pets'|'beer'|'fishing'|'reading'|'picnic'|'baskets'|'tickets'|'tea'|'shuttle'|'guitar'|'photo'|'guard'|'visitor';
