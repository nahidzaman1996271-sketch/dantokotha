/**
 * One drawing of a tooth in the gum. The box around it names a treatment in data-figure, and
 * styles.css shows and moves the parts that explain that treatment. It is decoration: the
 * treatment's name and description beside it say the same in words.
 */
export class ToothFigure {
  static TOOTH = "M60 95C50 60 70 40 95 45c13 3 17 10 25 10s12-7 25-10c25-5 45 15 35 50-4 25-8 40-10 55-2 40-10 100-22 112-10 6-14-27-18-57-2-15-6-25-10-25s-8 10-10 25c-4 30-8 63-18 57-12-12-20-72-22-112-2-15-6-30-10-55z";
  static SMALL = "M-24-34c8-8 16-2 24-2s16-6 24 2c7 9 3 24-1 36-3 14-4 44-11 44S4 26 0 26s-5 20-12 20-8-30-11-44c-4-12-8-27-1-36z";

  static svg() {
    const { TOOTH, SMALL } = ToothFigure;
    const brace = [[52, -14, 7], [120, 12, -9], [188, -10, 11]].map(([x, dy, turn]) =>
      `<g transform="translate(${x} 140)"><g class="crooked" style="--dy:${dy}px;--turn:${turn}deg"><path class="enamel" transform="scale(1.250)" d="${SMALL}"/><rect class="bracket" x="-9" y="-17" width="18" height="18" rx="2"/></g></g>`).join("");
    return `<svg viewBox="0 0 240 290" aria-hidden="true" focusable="false">
      <path class="gum" d="M0 152c24-14 48-12 66-2 18 8 90 8 108 0 18-10 42-12 66 2v138H0z"/>
      <g class="single">
        <path class="enamel" d="${TOOTH}"/>
        <path class="pulp" d="M93 104c-2-20 14-20 27-10 13-10 29-10 27 10-1 12-6 18-8 22h-38c-2-4-7-10-8-22z"/>
        <path class="canal" d="M107 120c-10 30-13 70-14 118M133 120c10 30 13 70 14 118"/>
      </g>
      <g class="for tooth-pain"><circle class="ring" cx="120" cy="108" r="20"/><circle class="ring" cx="120" cy="108" r="34"/><circle class="ring" cx="120" cy="108" r="48"/><circle class="nerve" cx="120" cy="108" r="9"/></g>
      <g class="for scaling"><path class="gumline" d="M67 148c18 8 88 8 106 0"/>
        <g class="plaque"><circle cx="70" cy="139" r="7"/><circle cx="86" cy="145" r="6"/><circle cx="103" cy="147" r="7"/><circle cx="121" cy="148" r="6"/><circle cx="138" cy="147" r="7"/><circle cx="154" cy="145" r="6"/><circle cx="169" cy="139" r="7"/></g>
        <path class="scaler" d="M172 138c10-4 12-14 8-22l34-74"/></g>
      <g class="for filling"><path class="hole" d="M96 45c-4 22 8 34 24 34s28-12 24-34c-10 2-16 10-24 10s-14-8-24-10z"/><path class="fill" d="M96 45c-4 22 8 34 24 34s28-12 24-34c-10 2-16 10-24 10s-14-8-24-10z"/></g>
      <g class="for root-canal"><path class="seal" pathLength="1" d="M120 104c-6 6-10 10-13 16-10 30-13 70-14 118"/><path class="seal" pathLength="1" d="M120 104c6 6 10 10 13 16 10 30 13 70 14 118"/></g>
      <g class="for braces">${brace}<path class="wire" pathLength="1" d="M14 130h212"/></g>
      <g class="for child-visit"><path class="coming" transform="translate(120 222) scale(1.200)" d="${SMALL}"/><path class="enamel" transform="translate(120 112) scale(1.500)" d="${SMALL}"/><path class="tick" pathLength="1" d="M102 96l13 14 26-30"/></g>
    </svg>`;
  }
}
