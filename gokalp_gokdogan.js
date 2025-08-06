const FILLED_HEART = `<svg class="like-icon" width="24" height="24" viewBox="0 0 24 24" fill="#FF8B09" stroke="#FF8B09" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21C12 21 4 13.28 4 8.5C4 6.01 6.01 4 8.5 4C10.24 4 11.91 5.11 12.44 6.68C12.97 5.11 14.64 4 16.5 4C18.99 4 21 6.01 21 8.5C21 13.28 12 21 12 21Z"/></svg>`
const OUTLINED_HEART =`<svg class="like-icon" fill="#FF8B09" width="24px" height="24px" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M12 4.595a5.904 5.904 0 0 0-3.996-1.558 5.942 5.942 0 0 0-4.213 1.758c-2.353 2.363-2.352 6.059.002 8.412l7.332 7.332c.17.299.498.492.875.492a.99.99 0 0 0 .792-.409l7.415-7.415c2.354-2.354 2.354-6.049-.002-8.416a5.938 5.938 0 0 0-4.209-1.754A5.906 5.906 0 0 0 12 4.595zm6.791 1.61c1.563 1.571 1.564 4.025.002 5.588L12 18.586l-6.793-6.793c-1.562-1.563-1.561-4.017-.002-5.584.76-.756 1.754-1.172 2.799-1.172s2.035.416 2.789 1.17l.5.5a.999.999 0 0 0 1.414 0l.5-.5c1.512-1.509 4.074-1.505 5.584-.002z"></path></g></svg>`

let currentIndex = 0;
function scrollProductList(direction) {
  const $container = $("#product-list");
  const $card = $container.find('.product-card').first();
  const cardWidth = $card.outerWidth(true);
  const maxIndex = $container.children().length - 1;

  if (direction === 'right' && currentIndex < maxIndex) {
    currentIndex++;
  } else if (direction === 'left' && currentIndex > 0) {
    currentIndex--;
  }
  const maxScroll = $container[0].scrollWidth - $container[0].clientWidth;
  let newScrollPosition = currentIndex * cardWidth;

  newScrollPosition = Math.max(0, Math.min(newScrollPosition, maxScroll));

  $container.css('transform', `translateX(-${newScrollPosition}px)`);
}

function likeProduct(event) {
  const button = event.currentTarget;
  const productCard = button.closest('.product-card');
  const productId = productCard.id.replace('product-card-', '');

  let likedItems = JSON.parse(localStorage.getItem("LIKE_REC")) || [];

  const icon = button.querySelector('.like-icon');

  if (!likedItems.includes(productId)) {
    likedItems.push(productId);
    icon.innerHTML = FILLED_HEART;
  } 
  else {
    likedItems = likedItems.filter(id => id !== productId);
    icon.innerHTML = OUTLINED_HEART
  }

  localStorage.setItem("LIKE_REC", JSON.stringify(likedItems));
}


// Added following check because of the following line: You code should only run in homepage, if user is on any other page you need to console.log “wrong page”.
if (window.location.pathname === "/" || window.location.pathname.endsWith("gokalp_gokdogan.html")) {
  $(document).ready(function () {
    
    // Product card
    function createProductCard({
      img,
      id,
      brand,
      name,
      price,
      original_price,
      url

    }) {

      let discount = ""
      if (original_price != price){
          discount = Math.round(((original_price - price) / original_price) * 100)
      }


      const likedItems = JSON.parse(localStorage.getItem("LIKE_REC")) || [];
      
      const isLiked = likedItems.includes(String(id));

      const card = `
        <div class="product-card" id="product-card-${id}">
          <div class="product-image">
            <img src="${img}" alt="${name}" >
            <button class="like">
              ${isLiked
                ? FILLED_HEART
                : OUTLINED_HEART
              }
            </button>
          </div>
          <div class="product-info">
            <p>
              <strong class="product-brand">${brand}</strong>
              - ${name}
            </p>
            ${discount ? `
              <div>
                <span class="old-price">${original_price} TL</span>
                <span class="discount"> %${discount}</span>
              </div>
              <div class="price">${price} TL </div>` : 
              `
              <div>${" "}</div>
              <div class="reviews">${price} TL </div>
              `
              
            }
            
            <button class="add-to-cart">Sepete Ekle</button>

          </div>
        </div>
      `;
      $("#product-list").append(card);
      $(`#product-card-${id} .like`).on("click", function(event) {
        likeProduct(event);
        event.stopPropagation(); 
      });
      $(`#product-card-${id} .add-to-cart`).on("click", function(event) {
        event.stopPropagation(); 
        let cart = JSON.parse(localStorage.getItem("CART_REC")) || [];
        if (!cart.includes(String(id))) {
          cart.push(String(id));
          localStorage.setItem("CART_REC", JSON.stringify(cart));
          alert("Ürün sepete eklendi!");
        }
        else {
          cart = cart.filter(cartId => cartId !== String(id));
          localStorage.setItem("CART_REC", JSON.stringify(cart));
          alert("Ürün sepeten çıkarıldı!");
        }
      });
      $(`#product-card-${id}`).on("click", function(event) {

        if (!$(event.target).closest('.like').length && !$(event.target).closest('.add-to-cart').length) {
          window.open(url, '_blank');
        }
      });
      
    }

    const storedItems = localStorage.getItem("ITEM_REC");

    if (storedItems) {
      const data = JSON.parse(storedItems);
      data.forEach(item => {
        createProductCard( item);
      });
    } else {

      const apiURL = "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";

      fetch(apiURL)
        .then(response => response.json())
        .then(data => {
          localStorage.setItem("ITEM_REC", JSON.stringify(data));
          data.forEach(item => createProductCard(item));
        })
        .catch(error => {
          console.error("Err: ", error);
        });
    }



    

  });
}
else {
  console.log("wrong page");
}