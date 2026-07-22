"use client";

import {

Cpu,
Zap,
TriangleAlert,
FileText

} from "lucide-react";

const cards=[

{
title:"Devices",
value:"12",
icon:<Cpu size={30}/>
},

{
title:"Power",
value:"286W",
icon:<Zap size={30}/>
},

{
title:"Alerts",
value:"6",
icon:<TriangleAlert size={30}/>
},

{
title:"Reports",
value:"15",
icon:<FileText size={30}/>
}

];

export default function SummaryCards(){

return(

<div className="grid lg:grid-cols-4 gap-6">

{

cards.map((card)=>(

<div
key={card.title}
className="bg-white rounded-xl shadow hover:shadow-lg transition-all p-6 flex justify-between items-center"
>

<div>

<p className="text-gray-500">

{card.title}

</p>

<h2 className="text-4xl font-bold mt-2">

{card.value}

</h2>

</div>

<div className="text-green-700">

{card.icon}

</div>

</div>

))

}

</div>

)

}