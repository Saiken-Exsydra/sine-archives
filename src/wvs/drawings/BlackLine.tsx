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

export function basilica(mini: boolean): Drawing {
  return {
    shell:
      'M42 245H150L184 251H887L1005 242 1144 224 1163 227 1130 293 1127 313 1157 348 1092 357 997 373H255L175 357 93 321 52 288Z',
    vault: [604, 302, 48],
    upper: (
      <>
        <SternGear x={117} y={350} mini={mini} />
        <path
          className="w-metal"
          d="M107 248l19-14h116l23-27h81l32-29h94l14-23h173l16 21h83l19 26h80l15 22h97l23 21-106 12H107Z"
        />
        <path className="w-plate" d="M421 219l12-40 44-8 14-45h24l14-35h83l32 32h39l7 47 30 7 16 45Z" />
        <Bridge x={657} y={163} tiers={[81, 85, 66, 69, 41]} mini={mini} />
        <Bridge x={412} y={180} tiers={[58, 49, 53]} mini={mini} />
        <path className="w-metal" d="M360 178l-17-65 43-10 15 75M340 112l47-11 4 10-48 10Z M733 176l15-58 24 6-5 62Z" />
        <path
          className="w-fine"
          d="M69 244 351 117 566 25 657 70 758 122 1102 229 M216 229 462 98 565 27 844 202M60 244V211L183 240M1080 230 1144 190V225"
        />
        <Lattice x={657} y={73} h={42} w={20} mini={mini} />
        {!mini && (
          <>
            <Rail x={46} y={244} w={71} />
            <Rail x={934} y={241} w={71} />
            <path
              d="M343 126l45-11m-41 18 41-10m-40 16 42-10M370 166l-7-24m14 21-6-23M748 127l23 5m-24 1 23 5"
              className="w-fine"
            />
            <Windows x={252} y={229} n={12} />
            <Windows x={713} y={193} n={6} />
            <Rail x={290} y={205} w={39} />
            <Rail x={795} y={201} w={65} />
            <path className="w-metal" d="M1070 236 1074 209H1080L1084 233ZM59 245V202H62V245Z" />
            {repeat(9, (i) => (
              <Battery key={i} x={166 + i * 107} y={250} size={0.29} aft={i < 4} mini elevation={15} />
            ))}
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path
          className="w-plate"
          d="M69 272H235L270 264H903L968 255 1137 241 1121 282 1013 311 944 345H218L145 316 79 300Z"
        />
        <path className="w-dark" d="M222 283 259 271H925L967 302 941 337H257L214 313Z" />
        <path className="w-hatch" d="M162 326l84 26H936L1058 324 986 361H281L203 345Z" />
        <path
          className="w-gilt"
          d="M55 254H153L181 260H877L1011 252 1150 232M86 294l120 18 56 32H945L1005 312 1134 276M252 366H997"
        />
        {!mini && (
          <>
            {repeat(14, (i) => (
              <g key={i} transform={'translate(' + (265 + 47 * i) + ' 0)'}>
                <path className="w-metal" d="M0 278H44V332H0L-5 327V286Z" />
                <path className="w-fine" d="M2 280H41V324H2ZM2 311H41M7 316v5m4-5v5m4-5v5M36 314v8" />
                <path className="w-plate" d="M3 286 8 282H27L32 288V306H4Z" />
                <circle cx="18" cy="294" r="7" className="w-dark" />
                <path d="M17 295h21" className="w-fine" />
              </g>
            ))}
            <path
              className="w-fine"
              d="M78 276H221M91 285H215M176 271v44M187 271v50M995 264l133-16M979 269l140-14M976 275l130-13M995 331l108-34M260 356h678"
            />
            <Windows x={200} y={265} n={38} pitch={8} h={2} />
            <Windows x={705} y={265} n={27} pitch={8} h={2} />
            <path
              className="w-fine"
              d="M975 259 1130 242 1119 273 1018 301 968 337M994 310 991 273 1072 259M1080 325 1114 302 1115 329 1011 353H842M1040 314V340M1095 305V330M1072 307V334M76 268 190 268 211 291 188 313M100 300V272M105 302V272M128 306V272M133 306V272"
            />
            <path className="w-hatch" d="M976 298 1005 266 1106 253 1093 270 1014 294Z" />
            {repeat(7, (i) => (
              <path
                key={i}
                transform={`translate(${1005 + 13 * i} ${278 - 2 * i})`}
                className="w-dark"
                d="M0 0L4-7 11-8 7-1Z"
              />
            ))}
          </>
        )}
      </>
    ),
    rite: (
      <>
        <Nave x={424} y={249} w={307} h={61} bays={14} mini={mini} />
        <Nave x={485} y={189} w={144} h={68} bays={7} mini={mini} />
        <Nave x={519} y={125} w={93} h={52} bays={5} mini={mini} />
        <path className="w-sanctum" d="M511 246 522 145 532 121 541 83 565 24 588 83 598 120 608 145 620 246Z" />
        <path
          className="w-gilt"
          d="M408 244 481 155 514 141 565 26 608 130 659 186 749 244M420 244 481 174 515 159M492 117 565 26 630 112M440 239H715"
        />
        <Nave x={539} y={244} w={52} h={115} bays={2} mini={mini} />
        <Armillary x={565} y={87} r={41} mini={mini} />
        {[258, 384, 765, 902].map((x, i) => (
          <Nave key={x} x={x - 54} y={250} w={108} h={i === 1 || i === 2 ? 70 : 37} bays={5} mini={mini} />
        ))}
        {!mini && (
          <>
            {[453, 474, 498, 628, 704, 726].map((x, i) => (
              <path
                key={x}
                transform={'translate(' + x + ' 0)'}
                className="w-sanctum"
                d={'M-6 246V172L0 ' + (i === 2 || i === 3 ? 72 : 130) + ' 6 172V246ZM-3 232V178L0 160 3 178V232Z'}
              />
            ))}
            <path d="M262 341H492L548 362H658L712 341H942M423 349H490L525 362M693 362L718 349H773" className="w-gilt" />
          </>
        )}
      </>
    ),
    systems: (
      <>
        <Battery x={258} y={219} size={1.08} aft mini={mini} />
        <Battery x={372} y={183} size={1.15} aft mini={mini} elevation={10} />
        <Battery x={780} y={182} size={1.26} mini={mini} elevation={11} />
        <Battery x={914} y={219} size={1.32} mini={mini} />
        <Battery x={126} y={241} size={0.5} aft mini={mini} />
        <Battery x={1049} y={235} size={0.52} mini={mini} />
      </>
    ),
    inner: (
      <>
        <Machinery x={215} y={332} w={294} n={6} />
        <Bulkheads x={692} y={332} n={6} pitch={47} />
        <Bulkheads x={334} y={285} n={5} pitch={44} />
      </>
    ),
  };
}

export function choir(mini: boolean): Drawing {
  return {
    shell: 'M60 237 175 246H894L1014 238 1146 216 1110 286 1089 324 1050 348 905 356H275L180 335 100 298 61 262Z',
    vault: [610, 291, 39],
    upper: (
      <>
        <SternGear x={130} y={332} scale={0.93} mini={mini} />
        <path
          className="w-metal"
          d="M129 246 160 229H235L258 205H336L361 192H564L585 165H684L695 189H813L846 217H942L971 243 874 252H214Z"
        />
        <Bridge x={653} y={191} tiers={[105, 94, 77, 70, 47]} mini={mini} />
        <Lattice x={652} y={102} h={47} w={24} mini={mini} />
        <path className="w-plate" d="M509 197 522 135H549L565 197ZM517 135V124H554V135Z" />
        <path
          className="w-fine"
          d="M78 238 254 86 440 38 653 56 793 84 1118 222M180 226 441 44 842 217M325 202 652 64 1023 234"
        />
        {!mini && (
          <>
            <Rail x={62} y={237} w={69} />
            <Rail x={954} y={240} w={72} />
            <Windows x={252} y={220} n={76} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path
          className="w-plate"
          d="M92 258H243L266 267H894L941 251 1121 236 1097 277 974 295 909 333H275L222 307 105 285Z"
        />
        <path className="w-dark" d="M143 279H243L288 298H901L964 270 1076 263 986 293 923 337H261Z" />
        <path className="w-hatch" d="M218 319H957L902 349H308Z" />
        {!mini &&
          repeat(33, (i) => (
            <path
              key={i}
              transform={'translate(' + (224 + i * 22) + ' 271)'}
              className="w-fine"
              d="M0 0 9 39 15 48H19L10 0ZM0 43l6 10"
            />
          ))}
        <path
          className="w-gilt"
          d="M98 267H216Q288 266 314 300H860Q934 254 1127 241M211 323Q260 343 319 343H900Q978 337 1031 311"
        />
      </>
    ),
    rite: (
      <>
        <Nave x={291} y={246} w={534} h={39} bays={24} mini={mini} />
        {[
          [252, 113, 40],
          [350, 155, 31],
          [440, 123, 71],
          [793, 119, 42],
          [867, 166, 25],
        ].map(([x, y, r], i) => (
          <g key={x}>
            <Lattice x={x} y={223} h={211 - y + r} w={r * 0.81} mini={mini} />
            <path className="w-gilt" d={'M' + x + ' ' + (y - r - 14) + 'V222'} />
            <g className={'w-resonator w-resonator-' + i}>
              <Armillary x={x} y={y} r={r} mini={mini} slant={i % 2 ? 32 : -32} />
            </g>
          </g>
        ))}
        <path className="w-sanctum" d="M565 249V197L585 174 610 138 636 174 654 197V249Z" />
        <Nave x={573} y={248} w={73} h={53} bays={4} mini={mini} />
        {!mini && (
          <path
            className="w-gilt"
            d="M174 310Q344 386 552 304M662 304Q845 361 1018 303M175 316Q345 395 552 310M662 310Q845 367 1018 309"
          />
        )}
      </>
    ),
    systems: (
      <>
        <Battery x={190} y={238} mini={mini} aft size={0.75} />
        <Battery x={906} y={221} mini={mini} size={0.83} elevation={11} />
        <Battery x={998} y={239} mini={mini} size={0.73} />
        {!mini && (
          <>
            {repeat(10, (i) => (
              <g key={i} transform={`translate(${686 + i * 17} 278)`}>
                <path className="w-sanctum" d="M0 5 7 0 14 5 11 42 6 46 2 41ZM7 0V45" />
                <path className="w-crystal" d="M4 12 7 6 10 12 7 37Z" />
                <path className="w-fine" d="M0 7H14M1 9H13M3 37H12M3 40H11" />
              </g>
            ))}
            <path className="w-plate" d="M160 294 209 294 251 321H216ZM957 305 1038 280 1088 277 1055 301 941 327Z" />
            <path
              className="w-fine"
              d="M163 299H211M171 304H221M188 311H228M980 305 1069 282M967 311 1061 289M955 318 1054 295"
            />
            {repeat(5, (i) => (
              <Battery x={306 + i * 84} y={249} mini key={i} size={0.31} aft={i < 3} />
            ))}
          </>
        )}
      </>
    ),
    inner: (
      <>
        <Machinery x={223} y={323} w={265} n={5} />
        <Machinery x={677} y={332} w={202} n={3} />
      </>
    ),
  };
}

export function reliquary(mini: boolean): Drawing {
  return {
    shell: 'M58 236H197L251 245H930L1145 211 1115 269 1111 293 1070 336 956 356H247L165 319 84 296 55 261Z',
    vault: [632, 295, 38],
    upper: (
      <>
        <SternGear x={123} y={329} scale={0.9} mini={mini} />
        <path
          className="w-metal"
          d="M113 238 162 214H247L277 184H351L398 147H495L503 166H581L629 108H737L767 158H806L843 200H890L935 238 902 256H215Z"
        />
        <Bridge x={684} y={183} tiers={[156, 124, 126, 92, 88, 54, 52]} mini={mini} />
        <Bridge x={412} y={187} tiers={[98, 78, 62, 57]} mini={mini} />
        <Lattice x={683} y={56} h={39} w={22} mini={mini} />
        <path className="w-fine" d="M102 236 268 100 503 40 683 18 923 110 1112 216M121 235 683 18 1008 230" />
        {[322, 810].map((x, i) => (
          <g key={x} transform={'translate(' + x + ' 207) scale(' + (i ? 1 : -1) + ' 1)'}>
            <path className="w-plate" d="M-51 25V-22L-22-61H0L27-33V25Z" />
            <path className="w-hatch" d="M-38-17-18-49H-3L18-17Z" />
          </g>
        ))}
        {!mini && (
          <>
            <Rail x={61} y={235} w={62} />
            <Windows x={361} y={201} n={50} />
          </>
        )}
      </>
    ),
    armor: (
      <>
        <path className="w-plate" d="M66 251H876L1126 225 1098 274 1004 288 935 334H254L142 288 79 278Z" />
        <path className="w-gilt" d="M76 260H935L1127 235M195 317 252 343H937L1071 312M273 348H922" />
        <path className="w-hatch" d="M986 265 1102 245 1082 270 982 291ZM103 267H204L221 293H174Z" />
        <path
          className="w-fine"
          d="M83 266H185L198 279V308M919 261 1052 247 1097 241M993 333 1059 320 1108 280M1032 313V289M1038 311V287M1073 303V280"
        />
        {!mini &&
          repeat(11, (i) => (
            <g key={i} transform={'translate(' + (235 + i * 67) + ' 268)'}>
              <path className="w-metal" d="M0 6 6 0H54L63 9V49L57 55H6L0 49Z" />
              <path className="w-dark" d="M5 11 11 5H49L57 12V42L50 49H11L5 43Z" />
              <path className="w-hatch" d="M12 13H50V39H12Z" />
              <path className="w-fine" d="M14 42H48M10 9H50M21 10V41M41 10V41" />
              <Windows x={16} y={29} n={4} pitch={8} h={2} />
            </g>
          ))}
      </>
    ),
    rite: (
      <>
        <Nave x={366} y={246} h={46} w={386} bays={19} mini={mini} />
        <Nave x={576} y={208} h={56} w={94} bays={5} mini={mini} />
        <Lattice x={505} y={204} h={157} w={79} mini={mini} />
        <Armillary x={505} y={97} r={64} mini={mini} slant={-54} />
        {[
          [445, 91, -215, 36],
          [729, 83, 201, 40],
        ].map(([x, y, dx, dy]) => (
          <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
            <path className="w-sanctum" d={'M0-10L' + dx + ' ' + dy + ' 0 10Z'} />
            <path className="w-gilt" d={'M0-26L' + dx + ' ' + dy + ' 0 65'} />
            {!mini &&
              repeat(15, (i) => (
                <path
                  key={i}
                  className="w-fine"
                  d={
                    'M' +
                    (dx * i) / 16 +
                    ' ' +
                    ((dy * i) / 16 - (16 - i) * 0.6) +
                    'l' +
                    dx / 16 +
                    ' ' +
                    (dy / 16 + (16 - i) * 1.1)
                  }
                />
              ))}
            <Armillary x={dx} y={dy} r={17} mini={mini} slant={24} />
          </g>
        ))}
        <path
          className="w-gilt"
          d="M230 127 683 18 930 123 505 97 230 127 492 210 930 123"
          opacity=".5"
          strokeDasharray="5 5"
        />
      </>
    ),
    systems: (
      <>
        <Battery x={205} y={221} size={0.88} aft mini={mini} />
        <Battery x={890} y={206} size={0.85} mini={mini} />
        <Battery x={1001} y={227} size={0.68} mini={mini} />
        {[289, 363, 427, 742, 811].map((x, i) => (
          <Battery key={x} x={x} y={247} mini={mini} size={0.49} aft={i < 3} elevation={24} />
        ))}
        {!mini && (
          <>
            <Windows x={183} y={253} n={78} pitch={9} />
            <Rail x={509} y={198} w={67} />
          </>
        )}
      </>
    ),
    inner: (
      <>
        <Machinery x={275} y={325} w={209} n={4} />
        <Bulkheads x={489} y={325} n={2} pitch={39} />
        <Bulkheads x={705} y={325} n={7} pitch={40} />
      </>
    ),
  };
}

export function sepulcher(mini: boolean): Drawing {
  return {
    shell:
      'M117 251Q190 245 266 219Q319 201 401 201L632 200Q657 197 668 166L680 142Q684 136 701 136H735Q764 137 768 151L777 187Q780 199 809 200H957C1064 200 1125 211 1139 251Q1149 288 1098 310Q1053 328 940 328L426 328Q315 326 239 296L117 270Z',
    vault: [542, 263, 50],
    upper: (
      <>
        <path
          className="w-metal"
          d="M159 253 164 195H193Q196 241 246 238V275Q202 277 189 327H164L158 266 M135 250H98V270H135Z"
        />
        <path className="w-dark" d="M74 220H108L117 229V293L108 302H74Q49 292 49 261Q49 229 74 220Z" />
        <ellipse cx="76" cy="261" rx="21" ry="36" className="w-plate" />
        <ellipse cx="76" cy="261" rx="16" ry="31" className="w-dark" />
        <path className="w-plate" d="M60 261 81 255 133 257V265L81 268Z" />
        <path className="w-fine" d="M69 231 82 255 73 292M82 231 73 255 83 288M94 223V299M101 223V299" />
        <path
          className="w-metal"
          d="M687 138V106H692V138M700 138V115H704V138M713 138V94H718V138M729 138V109H732V138M742 138V118H746V138"
        />
      </>
    ),
    armor: (
      <>
        <path
          className="w-plate"
          d="M178 248 353 213H981Q1088 213 1115 238L1080 229H360ZM220 281 394 314H973L1062 306 978 319H390Z"
        />
        <path
          className="w-fine"
          d="M148 253 379 218H982Q1052 216 1127 243M231 290 405 321H956M260 232Q234 255 254 298M304 215Q273 250 300 314M1040 206Q1080 258 1041 322M1058 208Q1102 251 1057 319"
        />
        <path
          className="w-dark"
          d="M270 259Q301 226 376 226H979C1027 225 1057 242 1057 263S1035 300 976 300H377Q314 299 270 269Z"
        />
        {!mini && (
          <>
            <Machinery x={312} y={288} w={158} n={3} />
            <Machinery x={624} y={288} w={154} n={3} />
            {repeat(5, (i) => (
              <path
                key={i}
                transform={'translate(0 ' + i * 12 + ')'}
                className="w-metal"
                d="M805 233H931L946 237 931 241H805ZM814 233V241M916 233V241"
              />
            ))}
            <path
              className="w-fine"
              d="M286 259H466M289 267H475M339 235H457V231H611V236H776V295H627M304 279H440V293H509M657 237V227M702 237V217H780"
            />
          </>
        )}
      </>
    ),
    rite: (
      <>
        <path className="w-sanctum" d="M671 224V188Q673 163 711 144Q747 161 750 188V224Z" />
        <Nave x={683} y={222} w={56} h={50} bays={3} mini={mini} />
        <path
          className="w-gilt"
          d="M312 224H487L508 209H575L596 224H957M322 302H488L519 319H571L597 302H974M542 209H659Q665 178 681 166"
        />
        <path className="w-gilt" d="M485 223 468 255 486 301M598 224 617 259 599 301M541 218H660L677 205" />
      </>
    ),
    systems: (
      <>
        <ellipse cx={1003} cy={262} rx={38} ry={33} className="w-plate" />
        <ellipse cx={1003} cy={262} rx={27} ry={32} className="w-fine" />
        <ellipse cx={1003} cy={262} rx={14} ry={32} className="w-fine" />
        <path className="w-fine" d="M967 252H1038M966 262H1041M967 272H1037M209 246H134L120 252 145 257H281L325 248Z" />
        {!mini && (
          <>
            <Windows x={729} y={153} n={4} />
            <Rail x={807} y={199} w={100} />
            {repeat(6, (i) => (
              <path
                key={i}
                transform={'translate(' + (322 + i * 14) + ' 302)'}
                className="w-plate"
                d="M0 0H10V9L5 14 0 9Z"
              />
            ))}
          </>
        )}
      </>
    ),
    inner: <path className="w-gilt" d="M114 264H469M603 263H970M722 189V232H612M362 300V264" />,
  };
}
