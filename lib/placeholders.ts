
export const PLACEHOLDER_IMAGES: { [key: string]: string } = {
  CLOTHING: "https://media.istockphoto.com/id/1257563298/photo/fashion-clothes-on-a-rack-in-a-light-background-indoors-place-for-text.jpg?s=612x612&w=0&k=20&c=UTL3KlMvLkteLe_9l3QbMklBcyaKQM5j6mcDxxtTr4Y=",
  FOOD: "https://static.independent.co.uk/s3fs-public/thumbnails/image/2020/04/02/13/istock-1155240408.jpg",
  ELECTRONICS: "https://media.istockphoto.com/id/178716575/photo/mobile-devices.jpg?s=612x612&w=0&k=20&c=9YyINgAbcmjfY_HZe-i8FrLUS43-qZh6Sx6raIc_9vQ=",
  FURNITURE: "https://www.therugmaker.com.sg/wp-content/uploads/2023/05/Rugmaker_Blog-Piece_Interior-design-of-stylish-living-1024x683.jpg",
  BOOKS: "https://media.istockphoto.com/id/949118068/photo/books.jpg?s=612x612&w=0&k=20&c=1vbRHaA_aOl9tLIy6P2UANqQ27KQ_gSF-BH0sUjQ730=",
  TOYS: "https://media.istockphoto.com/id/528909115/photo/toy-box-full-of-soft-toys.jpg?s=612x612&w=0&k=20&c=3no0gi8elcxgF4fB8QlmYFCjeDpXQeSpDepWXGswYXM=",
  HOUSEHOLD: "https://media.istockphoto.com/id/510693044/photo/house-cleaning-product-on-wood-table.jpg?s=612x612&w=0&k=20&c=EZfeRCDgSMPnqG684zQBOqyNfDGx9JWTXS1Q2Lhrjy4=",
  OTHER: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ92PDUHiEiCoYZ63-i-63n99beZo0pvkuuHg&s",
};

export const getPlaceholderImage = (category: string): string => {
  return PLACEHOLDER_IMAGES[category.toUpperCase()] || PLACEHOLDER_IMAGES.OTHER;
};
