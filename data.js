// Where each view stands, what it joins on to, and the clear path between rooms
const N={"court": {"x": 4.55, "y": 7.15, "b": -50, "o": -52, "f": 0, "n": "Courtyard", "a": "الحوش", "out": 1, "night": 1, "l": [["living", "walk"], ["hall", "cut", 3.0, 5.6]]},
 "hall": {"x": 4.62, "y": 4.86, "b": -90, "o": 98, "f": 0, "n": "Entrance", "a": "المدخل", "night": 1, "l": [["reception", "walk"], ["court", "cut", 3.2, 5.05]]},
 "reception": {"x": 7.05, "y": 5.55, "b": 155, "o": 138, "f": 0, "n": "Reception", "a": "غرفة الخطار", "night": 1, "l": [["living", "walk"], ["hall", "walk"], ["aptliving", "cut", 11.6, 4.9]]},
 "living": {"x": 7.72, "y": 9.45, "b": 100, "o": 88, "f": 0, "n": "Living room", "a": "غرفة المعيشة", "night": 1, "l": [["court", "walk"], ["reception", "walk"], ["kitchen", "walk"]]},
 "kitchen": {"x": 6.05, "y": 12.55, "b": -55, "o": -50, "f": 0, "n": "Kitchen", "a": "المطبخ", "night": 1, "l": [["dining", "walk"], ["living", "walk"]]},
 "dining": {"x": 7.55, "y": 15.98, "b": -170, "o": 192, "f": 0, "n": "Dining", "a": "السفرة", "night": 1, "l": [["kitchen", "walk"], ["stair", "walk"]]},
 "stair": {"x": 7.95, "y": 17.25, "b": 35, "o": 26, "f": 0, "n": "Stair hall", "a": "الدرج", "night": 1, "l": [["dining", "walk"], ["office", "walk"], ["lounge", "cut", 9.0, 19.0]]},
 "office": {"x": 4.8, "y": 17.18, "b": -38, "o": -42, "f": 0, "n": "Office", "a": "المكتب", "night": 1, "l": [["stair", "walk"]]},
 "aptliving": {"x": 17.7, "y": 3.6, "b": -100, "o": -88, "f": 0, "n": "Apartment living", "a": "معيشة الشقة", "l": [["aptbed", "cut"], ["reception", "cut", 14.4, 5.2]]},
 "aptbed": {"x": 20.4, "y": 7.0, "b": 75, "o": 75, "f": 0, "n": "Apartment bedroom", "a": "غرفة نوم الشقة", "l": [["aptliving", "cut"]]},
 "lounge": {"x": 9.3, "y": 7.2, "b": -40, "o": -22, "f": 1, "n": "Family living", "a": "صالة العائلة", "l": [["master", "cut"], ["dressing", "cut"], ["stair", "cut", 10.4, 11.5], ["terrace", "cut", 11.4, 9.2]]},
 "master": {"x": 6.7, "y": 3.1, "b": 35, "o": 35, "f": 1, "n": "Master bedroom", "a": "غرفة النوم الرئيسية", "l": [["lounge", "cut"]]},
 "dressing": {"x": 4.4, "y": 12.3, "b": -10, "o": -10, "f": 1, "n": "Dressing room", "a": "غرفة الملابس", "l": [["lounge", "cut"]]},
 "terrace": {"x": 6.6, "y": 3.0, "b": -60, "o": 30, "f": 2, "n": "Roof terrace", "a": "السطح", "out": 1, "night": "only", "l": [["lounge", "cut"]]}};
const ROOMS=[[{"n": "Courtyard", "k": "court", "l": [0.251, 0.5621], "p": [0.6253, 0.7291], "a": "الحوش"},
 {"n": "Living room", "k": "living", "l": [0.3619, 0.4827], "p": [0.5263, 0.6229], "a": "غرفة المعيشة"},
 {"n": "Reception", "k": "reception", "l": [0.3316, 0.6203], "p": [0.6862, 0.6445], "a": "غرفة الخطار"},
 {"n": "Kitchen", "k": "kitchen", "l": [0.3147, 0.3827], "p": [0.3982, 0.6776], "a": "المطبخ"},
 {"n": "Entrance", "k": "hall", "l": [0.2457, 0.6462], "p": [0.7223, 0.7267], "a": "المدخل"},
 {"n": "Office", "k": "office", "l": [0.2876, 0.2468], "p": [0.2004, 0.7204], "a": "المكتب"},
 {"n": "Stair hall", "k": "stair", "l": [0.3813, 0.2449], "p": [0.2112, 0.6156], "a": "الدرج"},
 {"n": "Dining", "k": "dining", "l": [0.3674, 0.2806], "p": [0.2611, 0.6283], "a": "السفرة"},
 {"n": "Apartment main bedroom", "k": "aptbed", "l": [0.8207, 0.5374], "p": [0.5741, 0.2549], "s": "Apt. bedroom", "a": "غرفة نوم الشقة"},
 {"n": "Apartment living", "k": "aptliving", "l": [0.6565, 0.6922], "p": [0.7298, 0.3778], "s": "Apt. living", "a": "معيشة الشقة"},
 {"n": "Apartment kitchen", "k": "aptliving", "l": [0.776, 0.6922], "p": [0.7202, 0.2957], "s": "Apt. kitchen", "a": "مطبخ الشقة"}], [{"n": "Master bedroom", "k": "master", "l": [0.3477, 0.6805], "p": [0.8, 0.665], "s": "Master", "a": "غرفة النوم الرئيسية"},
 {"n": "Family living", "k": "lounge", "l": [0.4258, 0.5166], "p": [0.46, 0.595], "s": "Family room", "a": "صالة العائلة"},
 {"n": "Dressing room", "k": "dressing", "l": [0.267, 0.3465], "p": [0.343, 0.7351], "s": "Dressing", "a": "غرفة الملابس"},
 {"n": "Apartment main bedroom", "k": "aptbed", "l": [0.8207, 0.5374], "p": [0.5741, 0.2549], "s": "Apt. bedroom", "a": "غرفة نوم الشقة"},
 {"n": "Apartment living", "k": "aptliving", "l": [0.6565, 0.6922], "p": [0.7298, 0.3778], "s": "Apt. living", "a": "معيشة الشقة"},
 {"n": "Apartment kitchen", "k": "aptliving", "l": [0.776, 0.6922], "p": [0.7202, 0.2957], "s": "Apt. kitchen", "a": "مطبخ الشقة"}], [{"n": "Roof terrace", "k": "terrace", "l": [0.3398, 0.6961], "p": [0.7638, 0.6341], "a": "السطح"},
 {"n": "Apartment main bedroom", "k": "aptbed", "l": [0.8207, 0.5374], "p": [0.5741, 0.2549], "s": "Apt. bedroom", "a": "غرفة نوم الشقة"},
 {"n": "Apartment living", "k": "aptliving", "l": [0.6565, 0.6922], "p": [0.7298, 0.3778], "s": "Apt. living", "a": "معيشة الشقة"},
 {"n": "Apartment kitchen", "k": "aptliving", "l": [0.776, 0.6922], "p": [0.7202, 0.2957], "s": "Apt. kitchen", "a": "مطبخ الشقة"}]];
const ROUTES={"court-living": [[4.69, 7.59], [4.9, 8.0], [5.23, 8.32], [5.62, 8.56], [6.02, 8.79], [6.45, 8.95], [6.91, 9.03], [7.34, 9.19]], "living-reception": [[7.63, 8.96], [7.54, 8.47], [7.46, 7.98], [7.31, 7.51], [7.19, 7.03], [7.15, 6.53], [7.13, 6.04]], "reception-hall": [[6.55, 5.46], [6.07, 5.29], [5.59, 5.14], [5.09, 5.04]], "living-kitchen": [[7.64, 9.9], [7.57, 10.35], [7.47, 10.79], [7.28, 11.2], [7.0, 11.56], [6.68, 11.89], [6.36, 12.22]], "kitchen-dining": [[6.03, 13.05], [6.03, 13.54], [6.07, 14.04], [6.23, 14.51], [6.52, 14.91], [6.85, 15.27], [7.2, 15.63]], "dining-stair": [[7.61, 16.42], [7.74, 16.85]], "stair-office": [[7.5, 17.27], [7.05, 17.28], [6.6, 17.25], [6.15, 17.18], [5.7, 17.13], [5.25, 17.13]]};
const WALKS={"court-living": 4, "living-reception": 4, "reception-hall": 2, "living-kitchen": 3, "kitchen-dining": 4, "dining-stair": 1, "stair-office": 3};
// the light pictures taken along each walk
for(const[k,x,y]of [["court-living1", 4.848, 7.922], ["court-living2", 5.462, 8.469], ["court-living3", 6.191, 8.864], ["court-living4", 6.997, 9.055], ["living-reception1", 7.576, 8.669], ["living-reception2", 7.435, 7.888], ["living-reception3", 7.208, 7.128], ["living-reception4", 7.144, 6.337], ["reception-hall1", 6.232, 5.349], ["reception-hall2", 5.425, 5.106], ["living-kitchen1", 7.57, 10.349], ["living-kitchen2", 7.277, 11.205], ["living-kitchen3", 6.679, 11.891], ["kitchen-dining1", 6.026, 13.344], ["kitchen-dining2", 6.091, 14.133], ["kitchen-dining3", 6.455, 14.83], ["kitchen-dining4", 6.99, 15.416], ["dining-stair1", 7.667, 16.642], ["stair-office1", 7.16, 17.281], ["stair-office2", 6.373, 17.216], ["stair-office3", 5.588, 17.125]])N[k]={x,y,b:0,f:0,step:1};
