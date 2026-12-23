import {
  Armillary,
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

export function mercyNave(mini: boolean): Drawing {
  return {
    shell: 'M85 236H855L1082 218 1057 285 1007 347H245L117 325 86 289Z',
    inner: (
      <>
        <Machinery x={200} y={313} w={130} n={2} />
        <Bulkheads x={339} y={284} n={13} pitch={42} />
        <Bulkheads x={339} y={329} n={13} pitch={42} />
      </>
    ),
    upper: (
      <>
        <SternGear x={155} y={347} scale={0.7} mini={mini} />
        <path className="w-metal" d="M128 234V189L171 169H421V157H735L758 131H889L926 221H966V239Z" />
        <path className="w-plate" d="M424 224V148H709L755 190H889V223Z" />
        <Bridge x={817} y={186} tiers={[187, 157, 170, 154, 102]} mini={mini} />
        <path className="w-plate" d="M217 169V125Q217 86 279 86T341 125V169ZM361 169 356 104H403L420 169Z" />
        <path
          className="w-fine"
          d="M217 128H341M217 138H341M275 86Q238 92 238 126M280 86Q319 94 320 126M375 104V60L811 66V99M819 96V47L1048 218"
        />
        {!mini && (
          <>
            <Rail x={87} y={234} w={66} />
            <Rail x={439} y={158} w={158} />
            <Windows x={145} y={198} n={80} />
            <Windows x={144} y={216} n={78} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-plate" d="M98 252 987 241 1068 229 1031 297 739 324H163L115 293Z" />
        <path className="w-gilt" d="M107 259H839L1067 239M135 311 244 335H944L1030 301" />
        {!mini && (
          <>
            {repeat(6, (i) => (
              <g key={i} transform={'translate(' + (214 + i * 116) + ' 265)'}>
                <path className="w-dark" d="M0 0H107V43H0Z" />
                <path className="w-plate" d="M7 15H98L87 31H18Z" />
                <path className="w-fine" d="M21 16V2M80 16V2M9 20H93" />
              </g>
            ))}
            <Windows x={271} y={313} n={62} pitch={10} />
          </>
        )}
      </>
    ),
    rite: (
      <>
        <path className="w-sanctum" d="M411 189V130L535 67 668 130V190Z" />
        <Nave x={417} y={193} w={245} h={65} bays={12} mini={mini} />
        <Armillary x={536} y={111} r={42} mini={mini} />
        <path className="w-gilt" d="M149 231H905M415 140 535 81 656 141M444 119H631" />
      </>
    ),
    systems: (
      <>
        <path className="w-dark" d="M222 240V197L249 174H361L385 198V240Z" />
        <path className="w-metal" d="M239 214H368L351 233H256ZM263 211V200H333L344 211Z" />
        <path className="w-fine" d="M232 233V200L260 180H351L376 198V235M277 209V178M327 210V178" />
        <Bridge x={857} y={233} tiers={[113, 90]} mini={mini} />
      </>
    ),
  };
}

export function sacristy(mini: boolean): Drawing {
  return {
    shell: 'M93 252H682L727 231 1056 218 1042 303 1007 343H208L113 318Z',
    inner: (
      <>
        <Bulkheads x={188} y={324} n={8} pitch={55} />
        <Machinery x={652} y={316} w={261} n={4} />
      </>
    ),
    upper: (
      <>
        <SternGear x={152} y={344} scale={0.78} mini={mini} />
        <path className="w-metal" d="M157 252V225H271V245H674V180H737V133H877L904 192H968V230L777 238 685 257Z" />
        <Bridge x={811} y={182} tiers={[163, 139, 143, 113]} mini={mini} />
        <Lattice x={819} y={106} h={68} w={23} mini={mini} />
        <path className="w-plate" d="M685 182 673 107H717L730 181ZM674 116H718M683 126H720" />
        <path className="w-fine" d="M105 246 330 72 569 96 818 35 1044 218M575 247 818 35" />
        {!mini && (
          <>
            <Rail x={892} y={190} w={77} />
            <Windows x={678} y={188} n={25} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-plate" d="M103 269H712L754 249 1045 235 1018 303H148Z" />
        {repeat(8, (i) => (
          <path
            key={i}
            transform={'translate(' + (181 + i * 99) + ' 272)'}
            className="w-dark"
            d="M0 0H78L85 27H8ZM7 5H72V14H7Z"
            fillRule="evenodd"
          />
        ))}
        <path className="w-gilt" d="M137 314H1005L1039 294M107 262H697L741 242 1048 226" />
        {!mini && <Windows x={219} y={326} n={67} pitch={11} />}
      </>
    ),
    rite: (
      <>
        <Nave x={737} y={231} w={146} h={50} bays={7} mini={mini} />
        <Armillary x={806} y={205} r={30} mini={mini} />
        <path className="w-gilt" d="M718 215 803 158 909 212M698 225H910" />
      </>
    ),
    systems: (
      <>
        {repeat(2, (i) => (
          <g
            transform={'translate(' + (346 + 225 * i) + ' 249) scale(' + (i ? -0.84 : 1) + ' ' + (i ? 0.85 : 1) + ')'}
            key={i}
          >
            <Lattice x={0} y={0} h={152} w={73} mini={mini} />
            <path className="w-plate" d="M-149-109-14-163 58-146 56-122-2-140Z" />
            <path
              className="w-gilt"
              d="M-139-103-7-136 56-115M-147-105V-50L-139-42-134-51M-140-106V-50M-148-111-7-180 56-151"
            />
            <path className="w-hatch" d="M-125-115-12-159-8-141Z" />
          </g>
        ))}
        {repeat(6, (i) => (
          <path
            key={i}
            transform={'translate(' + (273 + i * 61) + ' 250)'}
            className="w-metal"
            d="M0 0V-24H54V0ZM5-22V0M10-22V0M15-22V0M20-22V0M25-22V0M30-22V0M35-22V0M40-22V0M45-22V0"
          />
        ))}
      </>
    ),
  };
}

export function ossuary(mini: boolean): Drawing {
  return {
    shell: 'M161 240H278L304 266H513L544 236H846L1030 212 1007 295 949 333H599L492 311H242L182 293Z',
    inner: (
      <>
        <Machinery x={266} y={308} w={245} n={4} />
        <Bulkheads x={580} y={294} n={8} pitch={40} />
      </>
    ),
    upper: (
      <>
        <SternGear x={226} y={322} scale={0.72} mini={mini} />
        <path className="w-metal" d="M516 262V204H600V181H769L812 213H883L907 236Z" />
        <Bridge x={688} y={211} tiers={[168, 146, 134]} mini={mini} />
        <Lattice x={654} y={157} h={101} w={56} mini={mini} />
        <path className="w-fine" d="M167 234 285 112 651 57 816 213M477 233 660 58 996 218" />
        {!mini && (
          <>
            <Rail x={845} y={232} w={57} />
            <Windows x={718} y={222} n={13} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-plate" d="M189 265H281L302 281H528L552 251 1014 227 985 278 942 315H628L520 299H228Z" />
        <path className="w-dark" d="M567 265H941L856 303H593Z" />
        <path className="w-gilt" d="M184 252H266L313 274H524L563 244 1016 222M243 302H490L609 325H923" />
        {!mini && (
          <>
            <Windows x={586} y={271} n={27} pitch={12} />
            <Windows x={605} y={285} n={20} pitch={12} />
          </>
        )}
      </>
    ),
    rite: (
      <>
        <Nave x={563} y={239} w={138} h={41} bays={6} mini={mini} />
        <Armillary x={655} y={106} r={36} mini={mini} />
        <path className="w-gilt" d="M517 222 655 79 778 205M608 183 658 131 709 190" />
      </>
    ),
    systems: (
      <>
        <path className="w-dark" d="M295 262H508V253H295ZM180 239H252V231H184Z" />
        <path className="w-plate" d="M184 238 266 104H332L464 260H436L321 127H281L208 238Z" />
        <path className="w-fine" d="M193 232 272 111H328L450 258M301 114V207M314 114V207M414 234 575 206" />
        <path className="w-dark" d="M269 211 281 199H330L347 211V252H269Z" />
        <Armillary x={307} y={227} r={24} mini={mini} slant={15} />
        {repeat(3, (i) => (
          <g key={i} transform={'translate(' + (386 + i * 45) + ' 240)'}>
            <circle r="21" className="w-plate" />
            <circle r="13" className="w-hatch" />
            <circle r="5" className="w-dark" />
          </g>
        ))}
        <path className="w-plate" d="M796 209V178Q797 149 827 149Q856 149 856 179V210Z" />
      </>
    ),
  };
}
