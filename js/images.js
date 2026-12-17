var pictures_name = document.querySelectorAll('.picture_name');
var picture_list = document.querySelector("#picture_list");        
const upload_image = document.getElementById("upload_image");
const drag_and_drop = document.getElementById("drag_and_drop");
//var picture_modpacks = document.querySelector(".picture_modpacks");
var modal_change_modpack = document.querySelector(".modal_change_modpack"); 
var image_url_input = document.querySelector(".add_new_image input[name='image_url']")     
var modal_new_tags = document.querySelector(".modal_new_tags");
var  pictures_images = document.querySelectorAll('.pic');
const external_image_form = document.getElementById('upload_external_image'); // Nahraďte 'external_image_form' ID vášho formulára
const modal_add_new_comment = document.querySelector('.modal_add_new_comment');
const image_tags_map = document.querySelector('.image_tags_map');
const submitButton = document.querySelector("button[name='add_new_ext_pic']");
const add_new_image = document.querySelector(".add_new_image");
const image_galleries = document.querySelector(".image_galleries");
const modal_new_gallery = document.querySelector(".modal_new_gallery");
const modal_new_gallery_input = document.querySelector(".modal_new_gallery input[name='gallery_name']");
const modal_new_gallery_textarea = document.querySelector(".modal_new_gallery textarea[name='gallery_description']");
const modal_new_gallery_select = document.querySelector(".modal_new_gallery select[name='gallery_category']");
const image_galleries_list = document.querySelector(".image_galleries_list");
const image_add_comment = document.querySelector(".image_add_comment");


image_add_comment.addEventListener("click", function(event){
  if(event.target.tagName==="BUTTON" && event.target.name==="close_comment_modal"){
    document.querySelector(".image_add_comment").close();
  } else if(event.target.tagName==="BUTTON" && event.target.name==="save_comment"){
    const comment_input = image_add_comment.querySelector("input[name='comment_text']");
    const comment_text = getCommentText(comment_input);
    if (comment_text === null) return;
    if (AddComment(sessionStorage.getItem("picture_id"), comment_text)) {
      comment_input.value = "";
      image_add_comment.close();
    }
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
  if (event.target.tagName === "DIV" && event.target.hasAttribute("gallery-id")) {
    const galleryId = event.target.getAttribute("gallery-id");
    sessionStorage.setItem("galery_id", galleryIdId);
    window.location.href = "gallery.php?gallery_id="+galleryId;
  } else if (event.target.tagName === "DIV" && event.target.classList.contains("gallery_name")) {
    const nameEl = event.target;
    const galleryId = nameEl.closest(".gallery_list_item").getAttribute("gallery-id");
    const originalName = nameEl.innerText.trim();

    nameEl.contentEditable = "true";
    nameEl.focus();

    nameEl.addEventListener("blur", function saveOnBlur() {
        nameEl.contentEditable = "false";
        nameEl.removeEventListener("blur", saveOnBlur);

        const newName = nameEl.innerText.trim();

        if (newName && newName !== originalName) {
            updateGalleryName(galleryId, newName);
        } else {
            nameEl.innerText = originalName;
        }
    });
    
  } else if(event.target.tagName === "DIV" && event.target.classList.contains("gallery_remove")) {
    const galleryId = event.target.closest(".gallery_list_item").getAttribute("gallery-id");
    console.log(galleryId);
    deleteGallery(galleryId);
  }
  

  /* else if (event.target.name==="gallery_list_item"){
     const galleryId = event.target.getAttribute("gallery-id");
     //loaders gallery
     const overlay = document.createElement("div");
     overlay.classList.add("overlay_white");
     overlay.style.display = "flex";
     const loader = document.createElement("div");
     loader.classList.add("loader");
     overlay.appendChild(loader);
     document.body.appendChild(overlay); // nebo jiný rodičovský element
     document.body.style.overflow = "hidden";
      ShowImagesByGallery(galleryId);
      setTimeout(() => {
        document.body.removeChild(overlay);
        document.body.style.overflow = "auto";
      }, 5000);
    } */

});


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


image_tags_map.childNodes.forEach(node => {
  if (node.tagName === 'BUTTON') {
    //node.style.backgroundColor = '#222';
    }
});


add_new_image.addEventListener("click", function(event){
  if(event.target.tagName==="BUTTON"){
    if(event.target.name==="add_new_ext_pic"){
      if(document.querySelector(".add_new_image input[name='image_url']").value===""){
        ShowMessage("Please fill in all required fields.");
        return;
      }
      saveImage();
    }
  }
})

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

/* picture_modpacks.addEventListener("click", function(event){
  if (event.target.tagName === "BUTTON"){
    modal_change_modpack.showModal();
  }
}); */


modal_change_modpack.addEventListener("click", function(event) {
  // Skontrolujeme, či kliknutie bolo na tlačidlo s atribútom 'modpack-id'
if (event.target.tagName === "BUTTON" && event.target.hasAttribute("modpack-id")) {
    const modpackId = event.target.getAttribute("modpack-id"); 
    const modpackName = event.target.innerText;
    const imageId = sessionStorage.getItem("image_id");
    //degugg
    console.log("Modpack name:", modpackName); // Alebo alert, ak preferuješ
    console.log("Modpack ID:", modpackId); // Alebo alert, ak preferuješ
    console.log("image id:", imageId);
    // change modpack
    imageChangeModpack(imageId, modpackId,modpackName);
}
});

modal_add_new_comment.addEventListener("click", function(event) {
  // Skontrolujeme, či kliknutie bolo na tlačidlo s atribútom 'modpack-id'
if (event.target.tagName === "BUTTON" && event.target.hasAttribute("comment-id")) {
    const commentText = document.querySelector(".modal_add_new_comment textarea").innerHTML;
    //degugg
   
    // change modpack
    imageChangeModpack(imageId,commentText);
}
});

function check_url(){
const url = document.getElementById("image_url").value;
console.log(url);
if(url!==null || url!==""){
  //alert(url);   
  return false;
} else {
//alert("Empty url");
return false;
}

return true;
}


picture_list.addEventListener("click", function(event) {
  
  
  if (event.target.tagName === "BUTTON") {
    let buttonName = event.target.name; // <- deklarace pomocí let
    var imageId = event.target.closest(".picture").getAttribute("image-id");
    if (buttonName === "add_tag") {
      //AddImageTag(imageId);
      modal_new_tags.showModal();
    } else if (buttonName === "view_image") {
      viewImage(imageId);
    } else if (buttonName === "add_comment") {
      modal_add_new_comment.showModal();
      
    } else if (buttonName === "delete_image") {
      removeImage(imageId);
    } else if (buttonName === "image_modpack") {
      sessionStorage.setItem("image_id",imageId);var imageId = event.target.closest(".picture_action").getAttribute("image-id");
      modal_change_modpack.showModal();
      if(modal_change_modpack.open){
        const modal = document.querySelector('.modal_change_modpack');
        const inner = document.querySelector('.inner_change_modpack_layer');
        const innerHeight = inner.offsetHeight;
        modal.style.height = (innerHeight + 50) + 'px';
      }
    }
  }
});

picture_list.addEventListener("dblclick", function(event) {
  if (event.target.tagName === "DIV" && event.target.classList.contains("picture_name")) {
    var picture_name = event.target;
    sessionStorage.setItem("picture_name",picture_name.innerHTML);
    var imageId = picture_name.closest(".picture").getAttribute("image-id");
    picture_name.contentEditable = true;
    picture_name.setAttribute("placeholder","Image name");

    picture_name.onblur = function() {
      const new_image_name = picture_name.innerHTML;
      const old_image_name = sessionStorage.getItem("picture_name");
      if(new_image_name!==old_image_name){
        saveImageName(stripiHtml(picture_name.innerHTML), imageId);  
      } 
      picture_name.contentEditable = false;
    };
  }
});



modal_new_tags.addEventListener("click", function(event) {
  if (event.target.tagName === "BUTTON") {
   if(event.target.name==="add_new_tag"){
    var  tagId = event.target.getAttribute("tag-id");
    var imageId = sessionStorage.getItem("image_id");
     console.log(tagId,imageId);
    savetoImageTagList(tagId, imageId);
   } else if (event.target.name==="letter"){
     var letterButton = event.target.innerText;
     sortImagesTagsByLetters(letterButton);
   }
  }
});


function saveImageName(new_name,image_id){
  console.log(new_name);
  const xhttp = new XMLHttpRequest();
      xhttp.onload = function() {
       ShowMessage("Image name has been changed!");  
      }
      
    xhttp.open("POST", "picture_name.php",true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    var data = "image_id="+encodeURIComponent(image_id)+"&picture_title="+encodeURIComponent(new_name);                
    xhttp.send(data);
}


function AddImageTag(imageId){
console.log(imageId);
}

function removeImage(imageId){
console.log(imageId);
const xhttp = new XMLHttpRequest();
      xhttp.onload = function() {
         ShowMessage("Image has been removed!");
        document.querySelector('.picture[image-id="'+imageId+'"]').remove();
      }
      
    xhttp.open("POST", "picture_remove.php",true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    var data = "image_id="+encodeURIComponent(imageId);                
    xhttp.send(data);
}

function viewImage(imageId){

window.location.href="image.php?image_id="+imageId;
}

function addComment(imageId){
console.log(imageId);
}

function saveExternalImage() {
const image_name = document.querySelector('input[name="image_name"]').value;
const image_url = document.querySelector('input[name="image_url"]').value;
const modpack_id = document.querySelector('input[name="modpack_id"]').value;
const image_description = document.querySelector('textarea[name="image_description"]').value;

const xhttp = new XMLHttpRequest();
xhttp.onload = function() {
  ShowMessage("Image has been uploaded"); 
};

xhttp.open("POST", "images_add_ext_image.php", true);
xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
var data = "image_name=" + encodeURIComponent(image_name) + 
          "&image_url=" + encodeURIComponent(image_url) + 
          "&image_description=" + encodeURIComponent(image_description) + 
          "&modpack_id=" + encodeURIComponent(modpack_id);
          
xhttp.send(data);

return false; // ZASTAVÍ normálne odoslanie formulára
}




function imageChangeModpack(imageId, modpackId, modpackName) {
var xhttp = new XMLHttpRequest();

// Prepare the data before the request
xhttp.onreadystatechange = function() {
  if (this.readyState == 4 && this.status == 200) {
       ShowMessage("modpack has been changed!");
      //document.querySelector(`.bug[bug-id='${bugId}'] .bug_footer .bug_text`)
      document.querySelector(`.picture_action[image-id='${imageId}'] button`).innerText = modpackName;
      modal_change_modpack.close();
  }
}

// Send the request
xhttp.open("POST", "images_modpack_change.php", true);
xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
var data = "image_id=" + imageId + "&modpack_id=" + modpackId;
xhttp.send(data);
}



function checkImageExists(imageUrl) {
  const xhttp = new XMLHttpRequest();

  xhttp.onreadystatechange = function () {
      if (this.readyState === 4 && this.status === 200) {
          if (this.responseText === "true") {
              ShowMessage("Image already exists!");

              const inputField = document.querySelector(".add_new_image input[name='image_url']");
              inputField.style.border = "2px solid red";

              setTimeout(() => {
                  inputField.style.border = "";
                  inputField.value = "";
              }, 3000);
          } else {
              const inputField = document.querySelector(".add_new_image input[name='image_url']");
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
  console.log(imageId);
   var xhttp = new XMLHttpRequest();
   xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          ShowMessage("Comment added successfully!");
         modal_add_new_comment.close();
      }
     };
   data = "image_id="+imageId+"&comment_text="+commentText;
   xhttp.open("POST", "image_comment_add.php", true);
   xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
   xhttp.send(data);

}

function saveImage() {
  const imageName = document.querySelector('.add_new_image input[name="image_name"]').value;
  const imageUrl = document.querySelector('.add_new_image input[name="image_url"]').value;
  const imageDescription = document.querySelector('textarea[name="image_description"]').value;

  

  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function () {
    if (this.readyState === 4 && this.status === 200) {
     
      response = JSON.parse(this.responseText);
      const imageID = response.image_id;
           
      ShowMessage("Image saved successfully!");

      // Vyčistiť formulár
      document.querySelector('.add_new_image input[name="image_name"]').value = "";
      document.querySelector('.add_new_image input[name="image_url"]').value = "";
      document.querySelector('textarea[name="image_description"]').value = "";

      // Zavolajme hneď po uložení funkciu na získanie ID
      //fetchLatestImageIDAndInsert(imageName, imageUrl);



       const imageList = document.querySelector('.gallery_wrap');
      const html = `
        <div class="gallery_item" id="${imageID}">
            <img src="${imageUrl}" alt="${imageName}">
            <div class="gallery_item_description">${imageDescription}</div>
        </div>
      `;

      imageList.insertAdjacentHTML("afterbegin", html); 


    }
  };

  const data = 
    "image_name=" + encodeURIComponent(imageName) +
    "&image_url=" + encodeURIComponent(imageUrl) +
    "&image_description=" + encodeURIComponent(imageDescription);

  xhttp.open("POST", "images_save.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function fetchLatestImageIDAndInsert(imageName, imageUrl) {
  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function () {
    if (this.readyState === 4 && this.status === 200) {
      const imageID = this.responseText;

      // Prípadne definuj tieto premenné, ak ich potrebuješ z niekadiaľ:
      const modpackID = "";   // ← sem si daj správne ID
      const modpackName = ""; // ← a tu názov modpacku, ak je dostupný

      const imageList = document.querySelector('#picture_list');
      const html = `
        <div class="picture" image-id="${imageID}">
          <div class="picture_name">${imageName}</div>
          <div class="pic" image-id="${imageID}">
            <img src="${imageUrl}" alt="${imageName}">
          </div>
          <div class="picture_footer">
            <div class="picture_action" image-id="${imageID}">
              <button class="button blue_button" modpack-id="${modpackID || 2}" name="image_modpack" type="button">${modpackName || "Vanilla Minecraft"}</button>
              <button class="button small_button" name="add_tag" type="button"><i class="fas fa-tag"></i></button>
              <button class="button small_button" name="add_comment" type="button"><i class="fa fa-comment"></i></button>
              <button class="button small_button" name="view_image" type="button"><i class="fa fa-eye"></i></button>
              <button class="button small_button" name="delete_image" type="button"><i class="fa fa-times"></i></button>
            </div>
          </div>
        </div>
      `;

      imageList.insertAdjacentHTML("afterbegin", html);
    }
  };

  xhttp.open("GET", "images_get_latest_id.php", true);
  xhttp.send();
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
      document.querySelector("#picture_list").innerHTML = this.responseText;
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

function showNewGalleryForm() {
  modal_add_new_image.showModal();
}