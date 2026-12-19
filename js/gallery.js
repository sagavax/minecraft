const gallery_wrap = document.querySelector(".gallery_wrap");
const gallery_item = document.querySelector(".gallery_item");
const image_full_view = document.querySelector(".image_full_view"); //image_full_view

const modal_change_modpack = document.querySelector(".modal_change_modpack"); 
const image_galleries_list = document.querySelector(".image_galleries_list");
const modal_change_gallery = document.querySelector(".modal_change_gallery");
const modal_change_gallery_input = document.querySelector(".modal_change_gallery input");
const modal_change_gallery_close_button = document.querySelector(".modal_change_gallery button[name='close_gallery_modal']");

const modal_new_gallery = document.querySelector(".modal_new_gallery");
const modal_new_gallery_input = document.querySelector(".modal_new_gallery input[name='gallery_name']");
const modal_new_gallery_textarea = document.querySelector(".modal_new_gallery textarea[name='gallery_description']");
const modal_new_gallery_select = document.querySelector(".modal_new_gallery select[name='gallery_category']");
const modal_change_image_name = document.querySelector(".modal_change_image_name");
const modal_change_image_name_input = document.querySelector(".modal_change_image_name input");
//const add_new_image = document.querySelector(".add_new_image");
const image_url_input = document.querySelector(".add_new_image input[name='image_url']");
const image_galleries = document.querySelector(".image_galleries");
const modal_add_new_image = document.querySelector(".modal_add_new_image");

// ID galerie, ktorej obrazky su prave zobrazene; null = zobrazene vsetky obrazky
let currentGalleryId = null;

if(image_galleries_list){
  image_galleries_list.addEventListener("click", function(event){
    // krizik na zmazanie galerie riesi handler na .image_galleries
    if (event.target.closest(".gallery_remove")) return;

    const galleryItem = event.target.closest(".gallery_list_item[gallery-id]");
    if(galleryItem){
      const galleryId = galleryItem.getAttribute("gallery-id");
      sessionStorage.setItem("gallery_id", galleryId);
      ShowImagesInGallery(galleryId);
    }
  });
}


if(modal_change_image_name){
  modal_change_image_name.addEventListener("click", function(event){
    const button = event.target.closest("button");
    if(button){
      if(button.name === "save_new_name"){
        const newName = modal_change_image_name_input.value.trim();
        const imageId = modal_change_image_name.dataset.pictureId;
        if(newName === ""){
          ShowMessage("Please enter image name.");
          return;
        }
        changePictureName(imageId, newName);
      } else if (button.name==="close_dialog"){
         modal_change_image_name.close();
      }
    }
  });
}


if(modal_add_new_image){
modal_add_new_image.addEventListener("click", function(event){
  if(event.target.tagName==="BUTTON"){
    if(event.target.name==="add_new_ext_pic"){
      const imageUrl = document.querySelector(".modal_add_new_image input[name='image_url']").value;
      console.log("Image URL:", imageUrl);
      if(imageUrl===""){
          ShowMessage("Please enter image URL.");
          return;
        }
      saveImage();
    }
  }
})
}

if(image_url_input){
image_url_input.addEventListener("input", function(event) {
  checkImageExists(image_url_input.value);
})
}

if(image_url_input){
  image_url_input.addEventListener("dragover", function(event) {
    image_url_input.style.backgroundColor = "#d2f9be82";
  })
}

if(image_url_input){
["dragleave", "drop"].forEach(function(eventName) {
  image_url_input.addEventListener(eventName, function(event) {
    image_url_input.style.backgroundColor = "#eff3f4";
  })
})
}


modal_new_gallery.addEventListener("click", function(event) {
  if(event.target.tagName === "BUTTON" && event.target.name==="create_gallery"){
    if(modal_new_gallery_input.value===""){
      ShowMessage("Please enter a name for the gallery.");
      return
    } else {

      checkIfGalleryExists(modal_new_gallery_input.value);
      if(checkIfGalleryExists(modal_new_gallery_input.value)){
        ShowMessage("Gallery with this name already exists.");
        return;
      } else {
        createNewGallery();  
      }
      
    }
    //console.log("Volám createNewGallery()");
    //createNewGallery();
  } else if(event.target.tagName === "BUTTON" && event.target.name==="close_modal"){
    document.querySelector(".modal_new_gallery textarea[name='gallery_description']").value = "";
    document.querySelector(".modal_new_gallery input[name='gallery_name']").value = "";
    modal_new_gallery.close();
  }
});


image_galleries.addEventListener("click", function(event) {
  if (event.target.tagName === "BUTTON"){
    if(event.target.name==="all_galleries"){
      reloadGalleries();
    } else if (event.target.name==="add_new_gallery"){
     modal_new_gallery.showModal();
    } else if (event.target.name==="modpacks_galleries"){
      loadModpacksGalleries();
    } else if (event.target.name==="vanilla_galleries"){
      loadVanillaGalleries();
    } else if (event.target.name==="reload_galleries"){
      loadAllGalleries();
    } else if (event.target.name==="new_gallery"){
      modal_new_gallery.show();
    } 
  }
  // klik na galeriu (nacitanie obrazkov) riesi listener na .image_galleries_list
  if(event.target.tagName === "DIV" && event.target.classList.contains("gallery_remove")) {
    const galleryId = event.target.closest(".gallery_list_item").getAttribute("gallery-id");
    console.log(galleryId);
    deleteGallery(galleryId);
  }
});


const image_add_comment = document.querySelector(".image_add_comment");

function openAddCommentModal(imageId) {
  if (!image_add_comment) return;
  image_add_comment.setAttribute("image-id", imageId);
  const input = image_add_comment.querySelector("input[name='comment_text']");
  input.value = "";
  image_add_comment.showModal();
  input.focus();
}

function saveCommentFromModal() {
  const input = image_add_comment.querySelector("input[name='comment_text']");
  const commentText = input.value.trim();
  if (commentText === "") {
    input.style.border = "2px solid red";
    setTimeout(() => { input.style.border = ""; }, 2000);
    return;
  }
  addComment(image_add_comment.getAttribute("image-id"), commentText);
  input.value = "";
  image_add_comment.close();
}

if (image_add_comment) {
  image_add_comment.addEventListener("click", function(event) {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.name === "close_comment_modal") {
      image_add_comment.close();
    } else if (button.name === "save_comment") {
      saveCommentFromModal();
    }
  });

  image_add_comment.querySelector("input[name='comment_text']").addEventListener("keydown", function(event) {
    if (event.key === "Enter") saveCommentFromModal();
  });
}

gallery_wrap.addEventListener("contextmenu", (event) => {
  event.preventDefault(); // riešiš tu

  // celá karta, nie len <img> – nenačítaný obrázok má rozmer 0×0
  const galleryItem = event.target.closest(".gallery_item");
  if (!galleryItem) return;

  const imageId = galleryItem.id;
  CreateContextMenu(event, imageId);
});


gallery_wrap.addEventListener("click", function(event) {
    const target = event.target;

    // Klik na obrázok (kartu) v galérii
    const galleryItem = target.closest(".gallery_item");
    if (galleryItem) {
        const image_id = galleryItem.id;

        sessionStorage.setItem("picture_id", image_id);

        window.location.href = `image.php?image_id=${image_id}`;

        /* const image_full_view = document.querySelector(".image_full_view");
        const image_tag = image_full_view.querySelector("img");
        const image_name = image_full_view.querySelector(".image-name");

        // Vyčisti predchádzajúci obrázok
        image_tag.src = "";
        image_name.textContent = "";

        image_full_view.showModal();

        // Ak modal naozaj otvorený
        if (image_full_view.open) {
            fetch(`gallery_image_detail.php?image_id=${image_id}`)
                .then(response => response.json())
                .then(data => {
                    data.forEach(image => {
                        image_tag.src = image.picture_path;
                        image_name.textContent = image.picture_title;
                    });
                })
                .catch(error => {
                    console.error("Chyba pri načítaní obrázka:", error);
                });
        } */
    }

    // Klik na tlačidlo (pridanie komentára)
    if (target.tagName.toLowerCase() === "button" && target.name === "add_comment") {
        console.log("add comment");
       /*  const comment_input = document.querySelector(".input-container input");

        if (comment_input.value.trim() !== "") {
            addComment(comment_input.value.trim());
            comment_input.value = "";
        } else {
            alert("Please enter any comment");
            comment_input.style.border = "2px solid red";
            setTimeout(() => {
                comment_input.style.border = "1px solid #d1d1d1";
            }, 2000);
        } */
    }
});



/* image_full_view.addEventListener("click", function(event) {
    if (event.target.tagName.toLowerCase() === "img") {
        image_full_view.close();
    } 

    if(event.target.classList.contains("image-name")){
        const imageId = sessionStorage.getItem("picture_id"); 
        const picture_name = document.querySelector(".image_full_view .image-name");
        picture_name.setAttribute("contenteditable", "true");
        picture_name.focus();
           
        picture_name.onblur = function() {
        const new_image_name = picture_name.innerHTML;
        const old_image_name = sessionStorage.getItem("picture_name");
        if(new_image_name!==old_image_name){
            saveImageName(stripiHtml(picture_name.innerHTML), imageId);  
        } 
        picture_name.contentEditable = false;
        };
        }
}) */


function checkImageExists(imageUrl) {
  const xhttp = new XMLHttpRequest();

  xhttp.onreadystatechange = function () {
      if (this.readyState === 4 && this.status === 200) {
          if (this.responseText === "true") {
              ShowMessage("Image already exists!");

              const inputField = document.querySelector(".modal_add_new_image input[name='image_url']");
              inputField.style.border = "2px solid red";

              setTimeout(() => {
                  inputField.style.border = "";
                  inputField.value = "";
              }, 3000);
          } else {
              const inputField = document.querySelector(".modal_add_new_image input[name='image_url']");
              inputField.style.border = "2px solid green";

              setTimeout(() => {
                  inputField.style.border = "";
              }, 3000);
          }
      }
  };

  xhttp.open("GET", "images_check.php?image_url=" + encodeURIComponent(imageUrl), true);
  xhttp.send();
}


function addTagToImage(tagId){
  var xhttp = new XMLHttpRequest();
   xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          ShowMessage("Tag added successfully!");
      }
     };
   data = "image_id="+sessionStorage.getItem('image_id')+"&tag_id="+tagId;
   xhttp.open("POST", "image_add_tag.php", true);
   xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
   xhttp.send(data);
}

function sortImagesTagsByLetters(letterButton){
  const xhttp = new XMLHttpRequest();

  // Define what happens on successful data submission
  xhttp.onreadystatechange = function() {
      // Check if the request is complete and was successful
      if (this.readyState == 4 && this.status == 200) {
          // Show a message when the export is successful
          //ShowMessage("Videos tags have been sorted ...");
          document.querySelector(".tags_list").innerHTML = this.responseText;
      }
  };

  // Configure the request
  xhttp.open("POST", "image_tags_sort_by_letters.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");

  // You need to define the `data` variable before calling `exportCSV()`
  // For example:
  var data = "letter="+letterButton;
  // Send the request with data (assuming `data` is defined elsewhere)
  xhttp.send(data);
}

function savetoImageTagList(tagId, imageId){
  var xhttp = new XMLHttpRequest();
  console.log("image id:"+imageId+", tag id: "+tagId);
  // Check the state of the AJAX request
  xhttp.onreadystatechange = function() {
      // Check if the request is complete and was successful
      if (this.readyState == 4 && this.status == 200) {
          // Show a message when the export is successful
          ShowMessage("tags has been added successfully!");
      }
  };

  // Configure the request
  xhttp.open("POST", "image_tag_save.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");

  // You need to define the `data` variable before calling `exportCSV()`
  // For example:
   var data = "tag_id="+tagId+"&image_id="+imageId;

  // Send the request with data (assuming `data` is defined elsewhere)
  xhttp.send(data);
}

function stripiHtml(text) {
    // Vytvorí dočasný element, ktorý spracuje HTML ako text
    let div = document.createElement("div");
    div.innerHTML = text;
    return div.textContent || div.innerText || "";
}

function addComment(imageId, commentText){
   var xhttp = new XMLHttpRequest();
   xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          ShowMessage("Comment added successfully!");
      }
     };
   var data = "image_id="+encodeURIComponent(imageId)+"&comment_text="+encodeURIComponent(commentText);
   xhttp.open("POST", "image_comment_add.php", true);
   xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
   xhttp.send(data);

}

function saveImage() {
  const imageName = document.querySelector('.modal_add_new_image input[name="image_name"]').value;
  const imageUrl = document.querySelector('.modal_add_new_image input[name="image_url"]').value; 
  const imageDescription = document.querySelector('textarea[name="image_description"]').value;

  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function () {
    if (this.readyState !== 4) return;

    if (this.status !== 200) {
      console.error("saveImage failed:", this.status, this.responseText);
      ShowMessage("Could not save image (server error " + this.status + ").");
      return;
    }

    let response;
    try {
      response = JSON.parse(this.responseText);
    } catch (e) {
      console.error("saveImage: invalid JSON response:", JSON.stringify(this.responseText));
      ShowMessage("Could not save image (unexpected server response).");
      return;
    }

    if (!response || response.status !== "success") {
      console.error("saveImage: server reported failure:", response);
      ShowMessage(response && response.message ? response.message : "Could not save image.");
      return;
    }

    const imageID = response.image_id;

    ShowMessage("Image saved successfully!");

    // Vyčistiť formulár
    document.querySelector('.modal_add_new_image input[name="image_name"]').value = "";
    document.querySelector('.modal_add_new_image input[name="image_url"]').value = "";
    document.querySelector('textarea[name="image_description"]').value = "";

    document.querySelector(".modal_add_new_image").close();

    const imageList = document.querySelector('.gallery_wrap');
    if (!imageList) return;
    const html = `
      <div class="gallery_item" id="${imageID}">
          <img src="${imageUrl}" alt="${imageName}">
          <div class="gallery_item_description">${imageDescription}</div>
      </div>
    `;

    imageList.insertAdjacentHTML("afterbegin", html);
  };

  const data = 
    "image_name=" + encodeURIComponent(imageName) +
    "&image_url=" + encodeURIComponent(imageUrl) +
    "&image_description=" + encodeURIComponent(imageDescription);

  xhttp.open("POST", "images_save.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function loadLatestImage(){
  const latestImageId = sessionStorage.getItem("latest_image_id");
  if(latestImageId){
    const image = document.querySelector(".picture[image-id='"+latestImageId+"']");
    if(image){
      image.scrollIntoView({behavior: "smooth"});
    }
  }
}


function saveImageName(new_name,image_id){
  console.log(new_name);
  const xhttp = new XMLHttpRequest();
      xhttp.onload = function() {
        if (this.status === 200) {
          ShowMessage("Image name has been changed!");
        } else {
          console.error("Save image name failed:", this.status, this.responseText);
          ShowMessage("Error: image name could not be changed!");
        }
      }
      
    xhttp.open("POST", "picture_name.php",true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    var data = "image_id="+encodeURIComponent(image_id)+"&picture_title="+encodeURIComponent(new_name);                
    xhttp.send(data);
}

function stripiHtml(text) {
    // Vytvorí dočasný element, ktorý spracuje HTML ako text
    let div = document.createElement("div");
    div.innerHTML = text;
    return div.textContent || div.innerText || "";
}


function createNewGallery(){
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      ShowMessage("Gallery created successfully!");
      modal_new_gallery.close();
      document.querySelector(".image_galleries_list").insertAdjacentHTML("afterbegin", "<button class='button small_button gallery_button'>"+modal_new_gallery_input.value+"</button>");
    }
  };
  data = "gallery_name="+encodeURIComponent(modal_new_gallery_input.value)+"&gallery_description="+encodeURIComponent(modal_new_gallery_textarea.value)+"&gallery_category="+encodeURIComponent(modal_new_gallery_select.value);
  xhttp.open("POST", "gallery_create.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function checkIfGalleryExists(galleryName) {
  const galleryList = document.querySelector(".image_galleries_list"); // nebo '#image_galleries_list', záleží na vašem HTML
  if (!galleryList) return false;

  const buttons = galleryList.querySelectorAll("button");
  for (let button of buttons) {
    if (button.innerText === galleryName) {
      return true;
    }
  }
  return false;
}

function loadAllGalleries(){
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.querySelector(".image_galleries_list").innerHTML = this.responseText;
    }
  };
  xhttp.open("GET", "pictures_gallery_list.php", true);
  xhttp.send();
}

function ShowImagesByGallery(galleryId){
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.querySelector(".gallery_wrap").innerHTML = this.responseText;
      currentGalleryId = galleryId;
    }
  };
  xhttp.open("GET", "pictures_by_gallery.php?gallery_id="+galleryId, true);
  xhttp.send();
}


function deleteGallery(galleryId) {
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          ShowMessage("Gallery has been deleted successfully!");
          document.querySelector(".image_galleries_list .gallery_list_item").remove(); // ← tu si mazas element image_galleries_list
          //reloadGalleries();
      }
  };
  var data = "gallery_id=" + galleryId;
  xhttp.open("POST", "gallery_delete.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function loadVanillaGalleries(){
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.querySelector(".image_galleries_list").innerHTML = this.responseText;
    }
  };
  xhttp.open("GET", "pictures_vanilla_galleries.php", true);
  xhttp.send();
}

function loadModpacksGalleries(){
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.querySelector(".image_galleries_list").innerHTML = this.responseText;
    }
  };
  xhttp.open("GET", "pictures_modpacks_galleries.php", true);
  xhttp.send();
}


function updateGalleryName(galleryId, galleryName){
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.querySelector(".image_galleries_list").innerHTML = this.responseText;
    }
  };
  var data = "gallery_id=" + galleryId + "&gallery_name=" + encodeURIComponent(galleryName);
  xhttp.open("POST", "pictures_gallery_name_update.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function reloadGalleries(){
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.querySelector(".image_galleries_list").innerHTML = this.responseText;
    }
  };
  xhttp.open("GET", "pictures_all_galleries.php", true);
  xhttp.send();
}


function CreateContextMenu(event, imageId) {
  console.log("=== CreateContextMenu Debug ===");
  console.log("Event type:", typeof event);
  console.log("Event object:", event);
  console.log("clientX:", event?.clientX);
  console.log("clientY:", event?.clientY);
  console.log("pageX:", event?.pageX);
  console.log("pageY:", event?.pageY);
  console.log("ImageId:", imageId);
  console.log("==============================");
  
  // NAJPRV odstráň staré menu + vyčisti event listenery
  const oldMenu = document.querySelector(".custom-context-menu");
  if (oldMenu) {
    console.log("Removing old menu");
    oldMenu.remove();
    document.onclick = null;
    document.onkeydown = null;
  }

  // Vytvor menu
  const menu = document.createElement("div");
  menu.className = "custom-context-menu";
  
  const options = ["Change image name", "View", "Add comment", "Delete", "Add to gallery"];
  if (currentGalleryId) {
    options.push("Delete from gallery");
  }
  
  options.forEach(label => {
    const item = document.createElement("div");
    item.className = "context-menu-item";
    item.textContent = label;
    
    item.onclick = () => {
      if( label === "Change image name"){
        modal_change_image_name.dataset.pictureId = imageId;
        modal_change_image_name_input.value = "";
        getImageName(imageId);
        modal_change_image_name.showModal();
      } else if (label === "View") {
        sessionStorage.setItem("picture_id", imageId);
        window.location.href = `image.php?image_id=${imageId}`;
      } else if (label === "Add comment") {
        openAddCommentModal(imageId);
      } else if (label === "Delete") {
        removeImage(imageId);
      } else if (label === "Add to gallery") {
        sessionStorage.setItem("image_id", imageId);
        modal_change_gallery?.showModal?.();
      } else if (label === "Delete from gallery") {
        removeImageFromGallery(imageId, currentGalleryId);
      }
      menu.remove();
    };
    
    menu.appendChild(item);
  });

  // Pozícia a zobrazenie (s fallback ak nie sú súradnice)
  if (event && event.clientX !== undefined) {
    menu.style.left = event.clientX + "px";
    menu.style.top = event.clientY + "px";
  } else {
    // Ak nie je event, zobraz v strede obrazovky
    menu.style.left = (window.innerWidth / 2) + "px";
    menu.style.top = (window.innerHeight / 2) + "px";
  }
  document.body.appendChild(menu);

  // Zatvor pri kliknutí mimo alebo ESC
  setTimeout(() => {
    document.onclick = () => {
      menu.remove();
      document.onclick = null;
      document.onkeydown = null;
    };
    
    document.onkeydown = (e) => {
      if (e.key === 'Escape') {
        menu.remove();
        document.onclick = null;
        document.onkeydown = null;
      }
    };
  }, 10);
}


function showNewGalleryForm() {
 modal_add_new_image.showModal();
}

function removeImage(imageId) {
  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      ShowMessage("Image has been deleted successfully!");
      const imageElement = document.getElementById(imageId);
      if (imageElement) {
        imageElement.remove();
      }
    }
  };
  const data = "image_id=" + encodeURIComponent(imageId);
  xhttp.open("POST", "images_delete.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}  


function removeImageFromGallery(imageId, galleryId) {
  const xhttp = new XMLHttpRequest(); 
   xhttp.onreadystatechange = function() {
    if (this.readyState !== 4) return;

    let response = null;
    try {
      response = JSON.parse(this.responseText);
    } catch (e) {
      // PHP die() vracia obycajny text, nie JSON
    }

    if (this.status === 200 && response && response.success) {
      ShowMessage("Image has been removed from gallery!");
      const imageElement = document.getElementById(imageId);
      if (imageElement) {
        imageElement.remove();
      }
    } else {
      console.error("Remove from gallery failed:", this.status, this.responseText);
      ShowMessage("Error: image could not be removed from gallery!");
    }
  };
  const data = "image_id=" + encodeURIComponent(imageId) + "&gallery_id=" + encodeURIComponent(galleryId);
  xhttp.open("POST", "images_remove_from_gallery.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function getImageName(imageId){
  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState !== 4) return;
    if (this.status !== 200) {
      console.error("Get image name failed:", this.status, this.responseText);
      return;
    }
    try {
      const response = JSON.parse(this.responseText);
      if (response.success) {
        modal_change_image_name_input.value = response.message ?? "";
        modal_change_image_name_input.select();
      }
    } catch (e) {
      console.error("Invalid JSON:", this.responseText);
    }
  };
  xhttp.open("GET", "images_picture_name_get.php?image_id=" + encodeURIComponent(imageId), true);
  xhttp.send();
}

function changePictureName(imageId, imageName){
  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState !== 4) return;

    let response = null;
    try {
      response = JSON.parse(this.responseText);
    } catch (e) {
      // server nevratil JSON (napr. PHP chyba)
    }

    if (this.status === 200 && response && response.success) {
      ShowMessage("Image name has been changed!");
      modal_change_image_name.close();
    } else {
      console.error("Change image name failed:", this.status, this.responseText);
      ShowMessage(response && response.message ? response.message : "Error: image name could not be changed!");
    }
  };
  const data = "image_id=" + encodeURIComponent(imageId) + "&image_name=" + encodeURIComponent(imageName);
  xhttp.open("POST", "images_image_name_change.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}


function ShowImagesInGallery(galleryId){
  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState !== 4) return;
    if (this.status !== 200) {
      console.error("Show images in gallery failed:", this.status, this.responseText);
      ShowMessage("Error: gallery images could not be loaded!");
      return;
    }
    gallery_wrap.innerHTML = this.responseText;
    currentGalleryId = galleryId;
  };
  const data = "gallery_id=" + encodeURIComponent(galleryId);
  xhttp.open("POST", "gallery_images_list.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}