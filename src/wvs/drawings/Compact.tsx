import {
  Armillary,
  Battery,
  Bridge,
  Bulkheads,
  Lattice,
  Machinery,
  Nave,
  Rail,
  SternGear,
  Windows,
  repeat,
  type Drawing,
} from './Shipwright';

export function transept(mini: boolean): Drawing {
  return {
    shell: 'M83 247H266L287 234H730L878 246 1108 225 1082 272 1044 321 993 346H266L164 319 97 282Z',
    inner: (
      <>
        <Machinery x={224} y={312} w={229} n={4} />
        <Bulkheads x={470} y={315} n={10} pitch={45} />
      </>
    ),
    upper: (
      <>
        <SternGear x={115} y={326} scale={0.84} mini={mini} />
        <path className="w-metal" d="M162 246 209 217H291L308 183H378L406 161H620L652 183H751L798 208 853 243Z" />
        <Bridge x={671} y={200} tiers={[105, 89, 89, 74, 56, 54]} mini={mini} />
        <Bridge x={336} y={199} tiers={[84, 60, 67]} mini={mini} />
        <Lattice x={671} y={92} h={45} mini={mini} w={22} />
        <path className="w-fine" d="M121 245 335 125 507 52 671 47 752 137 1043 230M296 205 671 47 835 213" />
        {!mini && (
          <>
            <Rail x={87} w={84} y={247} />
            <Rail x={825} y={242} w={71} />
            <Windows x={310} y={214} n={56} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-plate" d="M124 265 251 259H855L1088 236 1056 285 931 317 780 333H316L213 305Z" />
        <path className="w-dark" d="M286 255H765L812 295 766 324H292L245 291Z" />
        {repeat(7, (i) => (
          <path
            key={i}
            transform={'translate(' + (292 + i * 67) + ' 261)'}
            className="w-metal"
            d="M0 0H57L65 31 57 56H0L-9 31ZM6 6H52L57 31 53 50H6L1 31Z"
            fillRule="evenodd"
          />
        ))}
        <path className="w-gilt" d="M108 254H231L291 240H742L799 256H939L1085 234M198 308 321 337H799L1016 307" />
        {!mini && (
          <>
            <Windows x={191} y={263} n={10} />
            <Windows x={792} y={263} n={20} />
          </>
        )}
      </>
    ),
    rite: (
      <>
        <Nave x={356} y={239} w={311} h={65} bays={13} mini={mini} />
        <Nave x={452} y={185} w={109} h={75} bays={5} mini={mini} />
        <path className="w-sanctum" d="M465 109 507 48 548 109Z" />
        <path
          className="w-gilt"
          d="M330 193 453 116 507 45 561 115 685 192M324 201 458 125M556 125 691 199M393 214Q429 251 504 251T632 213"
        />
        <Armillary x={507} y={124} r={66} slant={18} mini={mini} />
        {!mini && repeat(7, (i) => <Armillary key={i} x={320 + i * 67} y={289} r={22} slant={20} mini />)}
      </>
    ),
    systems: (
      <>
        <Battery x={254} y={226} aft size={0.87} mini={mini} />
        <Battery x={828} y={226} size={0.97} mini={mini} />
        <Battery x={943} y={241} size={0.63} mini={mini} />
        <Battery x={360} y={228} aft size={0.5} mini={mini} />
      </>
    ),
  };
}

export function belfry(mini: boolean): Drawing {
  return {
    shell: 'M88 254H375L412 236H895L1098 215 1052 317 998 344 307 336 216 315 103 285Z',
    inner: (
      <>
        <Bulkheads x={255} y={310} n={6} pitch={56} />
        <Machinery x={601} y={319} w={285} n={4} />
      </>
    ),
    upper: (
      <>
        <SternGear x={158} y={311} scale={0.89} mini={mini} />
        <path className="w-plate" d="M151 254 173 231H312L335 207H539L565 180H720L748 207H826L842 233H894V247Z" />
        <path className="w-metal" d="M396 210 376 139 419 132 438 210ZM373 147 371 136 421 128 425 138Z" />
        <Bridge x={639} y={224} tiers={[163, 152, 122, 107, 81, 89]} mini={mini} />
        <Lattice x={384} y={134} h={52} w={20} mini={mini} />
        <path className="w-fine" d="M106 254 384 82 639 29 843 166 1076 216M148 251 639 37 776 215" />
        {!mini && (
          <>
            <Rail x={90} y={254} w={86} />
            <Rail x={710} y={204} w={93} />
            <Windows x={178} y={237} n={30} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-dark" d="M145 262H391L429 249H940L1062 238 910 289 824 313H353L218 293Z" />
        <path className="w-plate" d="M402 274 455 254H799L863 267 817 306H435Z" />
        <path className="w-hatch" d="M283 312H849L986 299 939 325H367Z" />
        <path className="w-gilt" d="M129 262 338 267 356 263M409 250H886L1086 224M407 274H854M409 288H835" />
        {!mini && (
          <>
            <Windows x={451} y={263} n={39} />
            <Windows x={449} y={295} n={40} pitch={9} h={2} />
          </>
        )}
      </>
    ),
    rite: (
      <>
        <Nave x={415} y={238} w={138} h={53} bays={7} mini={mini} />
        <Nave x={595} y={122} w={88} h={73} bays={4} mini={mini} />
        <path className="w-sanctum" d="M570 60 609 42 639 19 669 42 708 60 674 68H604ZM557 109H721L681 123H596Z" />
        <path className="w-gilt" d="M573 108V69L639 22 702 69V108M570 72H709M612 123 571 222M669 123 714 222" />
        <Armillary x={639} y={85} r={29} mini={mini} />
      </>
    ),
    systems: (
      <>
        <path className="w-metal" d="M799 234 815 204H861L878 234ZM866 237V228H955V234Z" />
        <Lattice x={848} y={209} h={73} mini={mini} />
        <Armillary x={848} y={138} r={24} mini={mini} />
        <Battery x={251} y={240} aft mini={mini} size={0.73} />
        <Battery x={910} y={233} mini={mini} size={0.91} />
        <Battery x={763} y={209} mini={mini} size={0.45} elevation={21} />
      </>
    ),
  };
}

export function procession(mini: boolean): Drawing {
  return {
    shell: 'M109 255H435L549 226H795L1095 204 1044 252 982 321H272L129 284Z',
    inner: (
      <>
        <Machinery x={224} y={294} w={326} n={6} />
        <Bulkheads x={558} y={303} n={7} pitch={49} />
      </>
    ),
    upper: (
      <>
        <SternGear x={160} y={308} scale={0.76} mini={mini} />
        <path className="w-metal" d="M211 255 253 231H358L411 189H514L575 127H628L719 215H804L843 228 418 258Z" />
        <path
          className="w-plate"
          d="M338 219 289 139 339 149 413 219ZM315 171 359 173M415 195 385 125 432 132 485 194Z"
        />
        <Bridge x={590} y={189} tiers={[134, 119, 101]} mini={mini} />
        <path className="w-metal" d="M524 134 532 112 580 66 617 133Z" />
        <path className="w-fine" d="M125 253 548 104 572 44 580 83 734 219M300 225 571 50 975 211" />
        {!mini && (
          <>
            <Rail x={117} y={255} w={87} />
            <Windows x={262} y={238} n={17} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-plate" d="M133 264H414L555 239 1008 225 898 275 369 305 236 288Z" />
        <path className="w-dark" d="M329 276 568 247 933 236 801 266 382 289Z" />
        <path className="w-gilt" d="M114 258H393L573 231 1081 211M282 314H958L1014 266" />
        {!mini && (
          <>
            {repeat(9, (i) => (
              <path
                key={i}
                transform={'translate(' + (442 + i * 39) + ' ' + (268 - i * 2) + ')'}
                className="w-hatch"
                d="M0 0 19-13H44L25 0Z"
              />
            ))}
            <Windows x={390} y={296} n={56} pitch={10} h={3} />
          </>
        )}
      </>
    ),
    rite: (
      <>
        <Nave x={467} y={226} w={190} h={39} bays={9} mini={mini} />
        <path className="w-gilt" d="M366 228 485 176 575 66 684 213M364 235H435L564 114" />
        <Armillary x={570} y={106} r={24} mini={mini} />
      </>
    ),
    systems: (
      <>
        <path className="w-metal" d="M665 223V198H742V223Z" />
        <path className="w-hatch" d="M307 155 344 162 379 204H350ZM405 143 431 148 457 180H422Z" />
        <Battery x={822} y={224} size={1.03} mini={mini} />
        <Battery x={705} y={201} size={0.78} mini={mini} elevation={12} />
        <Battery x={261} y={237} size={0.72} aft mini={mini} />
        {repeat(4, (i) => (
          <path
            key={i}
            transform={'translate(' + (329 + i * 35) + ' 249)'}
            className="w-plate"
            d="M0 0-14-24H11L28 0ZM-8-20H12"
          />
        ))}
      </>
    ),
  };
}

export function cloister(mini: boolean): Drawing {
  return {
    shell: 'M126 242 312 249 415 236H781L1060 216 1037 249 1001 283 1010 296 964 321H296L153 300Z',
    inner: (
      <>
        <Bulkheads x={307} y={301} n={4} pitch={60} />
        <Machinery x={609} y={308} w={278} n={5} />
      </>
    ),
    upper: (
      <>
        <SternGear x={184} y={319} scale={0.72} mini={mini} />
        <path
          className="w-plate"
          d="M185 246 218 227H276L305 181 468 170 532 118H594L705 181 770 222H857L890 231 294 255Z"
        />
        <path className="w-dark" d="M296 204H419L454 225H276ZM623 199H708L748 222H637Z" />
        <Bridge x={572} y={189} tiers={[162, 145, 108]} mini={mini} />
        <path className="w-metal" d="M502 131 532 80H580L601 131ZM521 102H586M541 80V53H551V80" />
        <path className="w-fine" d="M206 237 546 60 899 228M422 231 543 64 670 204" />
        {!mini && (
          <>
            <Windows x={308} y={192} n={16} />
            <Rail x={136} y={243} w={54} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-metal" d="M144 252 280 257 931 243 1032 230 965 288 264 307 169 289Z" />
        <path className="w-dark" d="M245 273H933L852 296H298Z" />
        <path className="w-gilt" d="M169 268 926 253 1018 241M281 313H924L1001 281" />
        {!mini &&
          repeat(14, (i) => (
            <path
              key={i}
              className="w-plate"
              transform={'translate(' + (277 + 43 * i) + ' 276)'}
              d="M0 0H41L27 15H11Z"
            />
          ))}
      </>
    ),
    rite: (
      <>
        <Nave x={421} y={238} w={234} h={43} bays={12} mini={mini} />
        <Armillary x={553} y={103} r={31} mini={mini} slant={23} />
        <path className="w-gilt" d="M328 238Q549 60 776 223M317 236Q544 42 794 218" />
      </>
    ),
    systems: (
      <>
        <path className="w-plate" d="M633 227V188H692L755 223Z" />
        <path className="w-fine" d="M639 195H689L726 217H645ZM691 201H710" />
        <Battery x={804} y={230} size={0.81} mini={mini} />
        <Battery x={274} y={239} size={0.54} mini={mini} aft />
        <Battery x={675} y={192} size={0.44} mini={mini} elevation={36} />
        <Battery x={371} y={180} size={0.44} mini={mini} elevation={36} aft />
      </>
    ),
  };
}

export function vesper(mini: boolean): Drawing {
  return {
    shell: 'M175 253H425L502 228H768L1010 195 987 239 917 296 838 328H336L198 298Z',
    inner: (
      <>
        <Machinery x={349} y={309} w={174} n={3} />
        <Bulkheads x={552} y={300} n={6} pitch={42} />
      </>
    ),
    upper: (
      <>
        <SternGear x={232} y={318} scale={0.74} mini={mini} />
        <path className="w-plate" d="M298 259 314 211H468L503 172H597L637 135H727L808 222H897L690 252Z" />
        <Bridge x={681} y={183} tiers={[157, 162]} mini={mini} />
        <Lattice x={660} y={142} h={80} w={42} mini={mini} />
        <path className="w-fine" d="M189 250 390 174 659 62 911 208M391 174 478 245M685 141 660 62 805 221" />
        {!mini && (
          <>
            <Rail x={176} y={252} w={150} />
            <Windows x={626} y={199} n={15} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-plate" d="M204 263H481L547 242H811L982 217 932 265 734 307H411L249 296Z" />
        <path className="w-dark" d="M422 271 563 258 841 242 745 275 451 300Z" />
        <path className="w-gilt" d="M196 277H402L724 235 996 207M310 312H820L951 261" />
        {!mini && <Windows x={469} y={272} n={23} pitch={11} />}
      </>
    ),
    rite: (
      <>
        <Nave x={483} y={236} w={123} h={50} bays={6} mini={mini} />
        <Armillary x={658} y={98} r={29} mini={mini} />
        <path className="w-gilt" d="M554 187 656 66 742 148M656 60 542 178 487 204" />
      </>
    ),
    systems: (
      <>
        <path className="w-dark" d="M306 254 324 180 422 168 461 253Z" />
        <path className="w-plate" d="M281 225H447L422 247H307ZM345 222V207H409L424 222Z" />
        <path className="w-fine" d="M312 236H433M330 190 403 180 413 219" />
        <path className="w-hatch" d="M315 216 330 194 344 191 337 217ZM692 211H772L754 219H700Z" />
        <path className="w-fine" d="M334 239V201M348 239V183M420 225V178M291 230H439M644 192H771M648 207H771" />
        <Battery x={839} y={220} mini={mini} size={0.7} />
        <Battery x={551} y={174} mini={mini} size={0.46} aft />
      </>
    ),
  };
}
