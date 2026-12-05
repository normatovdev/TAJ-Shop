import pm17 from '../assets/17-promax.png' 
import mac from '../assets/macbook_cutout.png'
import airpods from '../assets/airpods_cutout.png'
import watch from '../assets/apple_watch.png'
import ps5 from '../assets/ps5_cutout.png'
import house from '../assets/house.png'
import accessories from '../assets/kalonka.jpg'
export const catalogcard = [

    {
        id: 1,
        img: pm17,
        title: "Смартфоны",
    },
    {
        id: 2,
        img: mac,
        title: "Ноутбуки",
    },
    {
        id: 3,
        img: watch,
        title: "Смарт часы",
    },
    {
        id: 4,
        img: airpods,
        title: "Наушники",
    },
    {
        id: 5,
        img: ps5,
        title: "Игровые товары",
    },
    {
        id: 6,
        img: house,
        title: "Для дома",
    },
    {
        id: 7,
        img: accessories,
        title: "Аксессуары",
    },
].map((item, idex, arr) => ({
    ...item,quantity: arr.length,
}))
