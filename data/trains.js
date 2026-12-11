/* DEMONSTRATION DATA ONLY. Not real Indian Railways information.
   route = [stationCode, minutes after start]. Replace with GET /api/trains later. */
window.DB = window.DB || {};
DB.trains = [
  { no: "11007", name: "Demo Deccan Express", start: "05:30", route: [["CSMT",0],["PUNE",200],["SUR",460],["SC",760]], classes: ["SL","3A","2A","CC","2S"] },
  { no: "11008", name: "Demo Deccan Return", start: "15:10", route: [["SC",0],["SUR",290],["PUNE",560],["CSMT",780]], classes: ["SL","3A","2A","1A"] },
  { no: "12010", name: "Demo Sahyadri Express", start: "07:00", route: [["CSMT",0],["PUNE",215]], classes: ["CC","2S","SL"] },
  { no: "12009", name: "Demo Pune Shatabdi", start: "06:15", route: [["PUNE",0],["CSMT",200]], classes: ["CC","2S"] },
  { no: "12951", name: "Demo Rajdhani Express", start: "16:00", route: [["CSMT",0],["ADI",500],["JP",900],["NDLS",1180]], classes: ["3A","2A","1A"] },
  { no: "12163", name: "Demo Garden City Mail", start: "22:00", route: [["SBC",0],["SUR",720],["PUNE",960],["CSMT",1180]], classes: ["SL","3A","2A","2S"] },
  { no: "12301", name: "Demo Howrah Express", start: "16:55", route: [["NDLS",0],["LKO",500],["HWH",1000]], classes: ["SL","3A","2A","1A"] },
  { no: "12603", name: "Demo Coast Link", start: "17:30", route: [["SC",0],["MAS",750]], classes: ["SL","3A","2A","CC"] },
  { no: "12625", name: "Demo Central Express", start: "18:00", route: [["NGP",0],["BPL",380],["NDLS",900]], classes: ["SL","3A","2A","1A"] },
  { no: "12607", name: "Demo Lalbagh Express", start: "06:20", route: [["SBC",0],["MAS",300]], classes: ["CC","2S","SL"] }
];
