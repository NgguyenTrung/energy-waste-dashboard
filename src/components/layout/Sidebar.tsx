"use client";

import {

LayoutDashboard,
Cpu,
TriangleAlert,
BarChart3,
Settings

} from "lucide-react";

const menus = [

{
name:"Dashboard",
icon:<LayoutDashboard size={20}/>
},

{
name:"Telemetry",
icon:<Cpu size={20}/>
},

{
name:"Alerts",
icon:<TriangleAlert size={20}/>
},

{
name:"Reports",
icon:<BarChart3 size={20}/>
},

{
name:"Settings",
icon:<Settings size={20}/>
}

];

export default function Sidebar(){

return(

<div className="w-64 bg-green-800 text-white min-h-screen">

<div className="p-8">

<h1 className="text-2xl font-bold">

⚡ Smart Home

</h1>

<p className="text-green-100 text-sm">

Energy Monitoring

</p>

</div>

<div className="mt-6">

{

menus.map((menu)=>(

<div
key={menu.name}
className="flex items-center gap-4 px-8 py-4 hover:bg-green-700 cursor-pointer transition-all"
>

{menu.icon}

<span>

{menu.name}

</span>

</div>

))

}

</div>

</div>

)

}