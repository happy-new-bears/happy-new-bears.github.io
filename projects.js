const papers=window.HAN_PAPERS;
const items=[
 ['Birmingham','brum',-7],['Singapore','smu',5],['Experience','experience',-5],
 ['Research','research',5],['Publications','papers',-4],['Teaching','teaching',6],
 ['Service','service',-4],['Dance','dance',6],['Contact','contact',-6]
];
const projects=[
 ['3D dance','Music-driven 3D dance',papers[0].items[0],'A genre-aware mixture of experts keeps the dance in style as the music changes. On FineDance, a five-way classifier recognised the target style in <b>77.25%</b> of generated dances.','Genre-aware motion generation'],
 ['Skating','Spot, Spell, Score',papers[0].items[1],'We use Qwen3-VL features to locate individual elements in a full skating programme and match them against <b>205 rulebook descriptions</b> to assign base scores.','Rule-based figure skating assessment'],
 ['Sound','Whence the Voice?',papers[1].items[0],'SCAV uses the mixed audio to locate <b>two simultaneous sound sources</b> in video, without manually labelled regions.','Self-supervised sound localisation'],
 ['Separation','Audio-visual separation',papers[1].items[2],'A plucked string fades faster than a bowed note. We found that <b>sound duration</b> changes the best stage for combining audio and visual features.','Separating individual instruments']
];
function product(i){return `<span class="drink d${i}" aria-hidden="true"></span>`}
function token(i){return `<span class="token" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*50}%" aria-hidden="true"></span>`}
