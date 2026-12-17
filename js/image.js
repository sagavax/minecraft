  //parse url and get image id
const urlParams = new URLSearchParams(window.location.search);
const imageId = urlParams.get('image_id');
const images_tags = document.querySelector(".image_detail_tags");
const image_description = document.querySelector(".image_description");
const modal_new_tags = document.querySelector(".modal_new_tags");
const old_description = document.querySelector(".image_description").innerText;
const picture_modpacks = document.querySelector(".picture_modpacks");
const modal_change_modpack = document.querySelector(".modal_change_modpack"); 
const modal_change_gallery = document.querySelector(".modal_change_gallery");
const modal_change_gallery_input = document.querySelector(".modal_change_gallery input");
const modal_change_gallery_close_button = document.querySelector(".modal_change_gallery button[name='close_gallery_modal']");
const image_add_comment = document.querySelector(".image_add_comment");
//
sessionStorage.setItem("picture_id",imageId);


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



modal_change_gallery_close_button.addEventListener("click", function(event){
  document.querySelector(".modal_change_gallery").close();
})




picture_modpacks.addEventListener("click", function(event){
  if (event.target.tagName === "BUTTON"){
    if(event.target.name==="image_modpack"){
    modal_change_modpack.showModal();
     if(modal_change_modpack.open){
        const modal = document.querySelector('.modal_change_modpack');
        const inner = document.querySelector('.inner_change_modpack_layer');
        const innerHeight = inner.offsetHeight;
        modal.style.height = (innerHeight + 150) + 'px';
      }
    }  else if (event.target.name==="change_gallery"){
      modal_change_gallery.show();
    }  
  }
});


modal_change_gallery.addEventListener("click", function(event) {
 if (event.target.tagName === "BUTTON" && event.target.name==="gallery") {
     const galleryId = event.target.getAttribute("gallery-id");
     const galleryName = event.target.innerText;
     const imageId = sessionStorage.getItem("picture_id");
     const oldName = document.querySelector(".picture_modpacks button[name='change_gallery']").innerText;
     console.log("oldName: ", oldName);
     if(oldName==galleryName){
      ShowMessage("Gallery has not been changed!");
      return;
     } else {
      imageChangeGallery(imageId, galleryId,galleryName);
     }
   } else if(event.target.name==="close_gallery_modal"){
     console.log("close_gallery_modal");
     document.querySelector(".modal_change_gallery").close();
   } else if (event.target.name==="create_gallery"){
      createNewGallery();
    } else if (event.target.name==="remove_from_gallery"){
      const imageId = sessionStorage.getItem("picture_id");
      removeImageFromGallery(imageId);
    }
})

modal_change_gallery_input.addEventListener("keyup", function(event){
  searchGallery(event.target.value);
})

modal_change_gallery_input.addEventListener("keydown", function(event){
  if(event.key==="Enter"){
    const newGalleryName = modal_change_gallery_input.value.trim();
    if (checkIfGalleryExist(newGalleryName)) {
      ShowMessage("Gallery already exists!");
      return;
    }
    createNewGallery();
  }
})

modal_change_modpack.addEventListener("click", function(event) {
  // Skontrolujeme, či kliknutie bolo na tlačidlo s atribútom 'modpack-id'
 if (event.target.tagName === "BUTTON" && event.target.hasAttribute("modpack-id")) {
     const modpackId = event.target.getAttribute("modpack-id");
     const modpackName = event.target.innerText;
     const imageId = sessionStorage.getItem("picture_id");
     //degugg
     // change modpack
     imageChangeModpack(imageId, modpackId,modpackName);
 }
});


images_tags.addEventListener("click", function(event){
  if (event.target.tagName === "BUTTON" && event.target.name==="new_tag"){
    document.querySelector(".modal_new_tags").showModal();
  }
});

modal_new_tags.addEventListener("click", function(event) {
  if (event.target.tagName === "BUTTON" && event.target.name == "add_new_tag") {
    // Získaj existujúce tagy zo stránky
    const existingTags = document.querySelector(".image_detail_tags").getAttribute("tag-list");
    
    // Preveď existujúce tagy na pole
    var tagsArray = existingTags ? JSON.parse(existingTags) : [];
    console.log("Tags Array:", tagsArray);

    // Získaj nový tag zo zvoleného tlačidla
    var newTag = event.target.innerText;

    // Skontroluj duplicitu
    if (tagsArray.includes(newTag)) {
      alert("Tag already exists.");
      return;  // Ak existuje, prerušíme funkciu
    } else {
      var tagId = event.target.getAttribute("tag-id");
      console.log("New tag added: ", tagId);

      // Pridaj tag do obrázku (ak je to potrebné)
      addTagToImage(tagId);

      // Ak chceš pridať nový tag do zoznamu na stránke
      tagsArray.push(newTag);

      // Ulož nový zoznam tagov späť do atribútu
      document.querySelector(".image_detail_tags").setAttribute("tag-list", JSON.stringify(tagsArray));

      // (Voliteľné) Ak chceš zmeniť stav na serveri alebo niečo podobné:
      // saveNewTagsToServer(tagsArray);
    }
  } 

  if(event.target.tagName === "BUTTON" && event.target.name == "letter"){
    var letterButton = event.target.innerText;
    sortImagesTagsByLetters(letterButton);
  }
});


image_description.addEventListener("click", function(event){
    image_description.setAttribute("contenteditable", "true");
    document.querySelector(".notification_message").style.display = "flex";
    document.querySelector(".notification_message").innerText = "Editing mode. Click outside the description to save changes.";
})


image_description.addEventListener("blur", function(event){
    var new_description = document.querySelector(".image_description").innerText;
    if(new_description==""){
      console.log("no change");
      document.querySelector(".notification_message").style.display = "none";
      return;
    }
    if(old_description==new_description){
      //ziadna zmena. nic sa nebude ukladat
      console.log("no change");
      document.querySelector(".notification_message").style.display = "none";
      return;  
    } else {
    document.querySelector(".notification_message").style.display = "none"; 
    //ShowMessage("Description saved!"); 
    //console.log("image_description saved");
    const pictureId = sessionStorage.getItem("picture_id");
    image_description.removeAttribute("contenteditable");
    saveImageDescrition(pictureId,new_description);
    }
});
  

function listenForDoubleClick(element) {
element.contentEditable = true;
setTimeout(function() {
  if (document.activeElement !== element) {
    element.contentEditable = false;
  }
}, 300);
}


var image_name_div = document.querySelector(".picture_name");

var old_image_name = image_name_div.innerText.trim();

image_name_div.contentEditable = false;

image_name_div.addEventListener("click", function () {
  if (image_name_div.isContentEditable) return; // úprava už beží
  old_image_name = image_name_div.innerText.trim();
  image_name_div.contentEditable = true;
  image_name_div.focus();
});

image_name_div.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    image_name_div.blur();
  } else if (event.key === "Escape") {
    image_name_div.innerText = old_image_name;
    image_name_div.blur();
  }
});

image_name_div.addEventListener("blur", function () {
  image_name_div.contentEditable = false;
  var image_name = image_name_div.innerText.trim();

  if (image_name === "") {            // prázdne meno → vrátiť späť
    image_name_div.innerText = old_image_name;
    return;
  }
  if (image_name === old_image_name) return; // bez zmeny

  saveImageName(image_name);
  old_image_name = image_name;
});


// Select the element that contains the picture comments
  var imageComments = document.querySelector(".picture_comments");

  // Add a click event listener to the image name div
  imageComments.addEventListener("click", function(event) {
      // Check if the clicked element is a button or an icon within a button
      if (event.target.tagName === "BUTTON" || event.target.tagName === "I") {
          // Log a message to the console for debugging purposes
          console.log("remove...");

          // Find the closest ancestor element with the class 'comment' and get its 'data-id' attribute
          const buttonId = event.target.closest(".comment").getAttribute("data-id");
          
          // Log the 'data-id' of the comment to the console
          console.log(buttonId);

          // Call the function to remove the comment, passing the 'data-id'
          removeComment(buttonId);
      }
  });



  // Validate the comment input; highlights it red and returns null when empty
  function getCommentText(comment_input) {
    var comment_text = comment_input.value.trim();
    if (comment_text === "") {
      alert("Please enter any comment");
      comment_input.style.border = "2px solid red";
      setTimeout(() => {
        comment_input.style.border = "1px solid #d1d1d1";
      }, 2000);
      return null;
    }
    return comment_text;
  }

   function AddComment(image_id, comment_text) {
      if (!image_id || !comment_text) {
        return false;
      }

      var xhttp = new XMLHttpRequest();
      xhttp.onreadystatechange = function() {
         if (this.readyState == 4 && this.status == 200) {
            alert("Komment bol vytvoreny!");
            countComments();
          }
        };
      var data = "comment_text="+encodeURIComponent(comment_text)+ "&image_id="+encodeURIComponent(image_id);
      xhttp.open("POST", "image_comment_create.php", true);
      xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
      xhttp.send(data);
      var comments = document.getElementById("comments");
      var div_comment = document.createElement("div");
      div_comment.classList.add("comment");

      // Fetch the maximum comment ID from the server
      fetch("picture_get_max_comment_id.php?picture_id=" + encodeURIComponent(image_id))
          .then(response => response.json())
          .then(data => {
             
      // Set the 'data-id' attribute of the 'div_comment' element to the fetched data (max comment ID)
            div_comment.setAttribute("data-id", data);

            // Create a new div element to wrap the comment text
            var divCommentWrap = document.createElement("div");
            // Add the class 'comment_text' to the newly created div
            divCommentWrap.classList.add("comment_text");
            // Append the comment text wrapper to the main comment div
            div_comment.appendChild(divCommentWrap);
            // Set the text content of the comment text wrapper to the provided comment text
            divCommentWrap.textContent = comment_text;

            // Create a new div element to wrap the footer of the comment (e.g., for action buttons)
            var divFooterWrap = document.createElement("div");
            // Add the class 'comment_footer' to the footer wrapper
            divFooterWrap.classList.add("comment_footer");
            // Append the footer wrapper to the main comment div
            div_comment.appendChild(divFooterWrap);

            // Create a button element for removing the comment
            var btnRemoveComment = document.createElement("button");
            // Add the classes 'button' and 'small_button' to the remove button
            btnRemoveComment.classList.add("button", "small_button");
            // Set the inner HTML of the remove button to an icon (font-awesome times icon)
            btnRemoveComment.innerHTML = "<i class='fa fa-times'></i>";
            // Append the remove button to the footer wrapper
            divFooterWrap.appendChild(btnRemoveComment);

            // Append the complete comment div to the comments section
            comments.appendChild(div_comment);
                })
          .catch(error => {
              console.error("Error fetching max comment ID:", error);
          });

      return true;
      }

  function reload_comments() {
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.querySelector(".picture_comments").innerHTML = this.responseText;
      countComments();
    }
  };
  picture_id=sessionStorage.getItem('picture_id');
  //xhttp.open("GET", "load_comments.php?video_id=<?php echo $_GET['video_id'] ?>", true);
  xhttp.open("GET", "image_load_comments.php?image_id="+picture_id, true);
  xhttp.send();
  }

  function countComments(){
      var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      document.getElementById("nr_of_comments").innerHTML = this.responseText;
      //alert(this.responseText);
    }
  };
  picture_id=sessionStorage.getItem('picture_id');
  //console.log(video_id);
  //xhttp.open("GET", "count_comments.php?video_id=<?php echo $_GET['video_id'] ?>", true);
  xhttp.open("GET", "image_count_comments.php?picture_id="+picture_id, true);
  xhttp.send();
  }

  function updateComment(comm_id,content){
  var url= "image_comment_update.php?comm_id="+encodeURIComponent(comm_id)+"&comment="+encodeURIComponent(content);
  //var url= "update_base_descr.php?base_id="+encodeURIComponent(base_id);
  var xhttp = new XMLHttpRequest();
          xhttp.open("POST", url, true);
          xhttp.send();

  //ajax update content
 }

 function removeComment(commId){
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
       if (this.readyState == 4 && this.status == 200) {
          alert("Komment bol vymazany!");
          var parent = document.querySelector(".picture_comments");
          var commentToDelete = parent.querySelector('.comment[data-id="' + commId + '"]');
          
          // If the comment to delete is found, you can proceed with removing it
          if (commentToDelete) {
              commentToDelete.remove(); // This will remove the element from the DOM
              countComments()
          } else {
              console.log('Comment not found');
          }
        }
      };
    var data = "comm_id="+commId;
    xhttp.open("POST", "image_comment_remove.php", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    xhttp.send(data);
  }

 function get_max_comment_id(){
  var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
    if (this.readyState == 4 && this.status == 200) {
      //document.getElementById("nr_of_comments").innerHTML = this.responseText;
      var max_comment_id = this.responseText;
      //funct1(max_comment_id);
    }
  };
  //xhttp.open("GET", "count_comments.php?video_id=<?php echo $_GET['video_id'] ?>", true);
  xhttp.open("GET", "picture_get_max_comment_id.php", true);
  xhttp.send();

 
 }


 function saveImageName(new_name){
   var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
       if (this.readyState == 4 && this.status == 200) {
         alert("Image name has been changed!");
        }
      };
    const imageId=sessionStorage.getItem('picture_id');
    const data = "new_name="+encodeURIComponent(new_name)+"&image_id="+imageId;
    xhttp.open("POST", "image_save_name.php", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    xhttp.send(data);
 }


 function addTagToImage(tagId){
   var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
       if (this.readyState == 4 && this.status == 200) {
          alert("Tag pridaný!");
       }
      };
    data = "image_id="+sessionStorage.getItem('picture_id')+"&tag_id="+tagId;
    xhttp.open("POST", "image_add_tag.php", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    xhttp.send(data);
 }

 function imageChangeModpack(imageId, modpackId, modpackName) {
  var xhttp = new XMLHttpRequest();

  // Prepare the data before the request
  var data = "image_id=" + imageId + "&modpack_id=" + modpackId;

  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          //alert("Modpack zmenený!");
          ShowMessage("Modpack changed!");
          document.querySelector(".picture_modpacks button").innerText = modpackName;
          modal_change_modpack.close();
      }
  }

  // Send the request
  xhttp.open("POST", "images_modpack_change.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function saveImageDescrition(pictureId, new_description) {
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          ShowMessage("Description of the image has been saved!");
      } else if (this.readyState == 4) {
          // Ošetrenie chýb pri neúspešnej požiadavke
          console.error("Chyba pri ukladaní popisu: " + this.status);
      }
  };

  // Opravený preklep z "nre_description" na "new_description"
  var data = "image_id=" + pictureId + "&description=" + encodeURIComponent(new_description);

  // Odoslanie POST požiadavky
  xhttp.open("POST", "image_save_description.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function sortImagesTagsByLetters(letterButton) {
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          document.querySelector(".tags_list").innerHTML = this.responseText;
      }
  };
  var data = "letter=" + letterButton;
  xhttp.open("POST", "image_tags_sort_by_letters.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}


function imageChangeGallery(imageId,galleryId,galleryName) {
  var xhttp = new XMLHttpRequest();

  // Prepare the data before the request
  var data = "image_id=" + encodeURIComponent(imageId) + "&gallery_id=" + encodeURIComponent(galleryId)+"&gallery_name="+encodeURIComponent(galleryName);

  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          //alert("Gallery zmenený!");
          document.querySelector(".picture_modpacks button[name='change_gallery']").innerText = galleryName;
          document.querySelector(".picture_modpacks button[name='change_gallery']").setAttribute("gallery-id", galleryId);
          modal_change_gallery.close();
          ShowMessage("Gallery has been changed!");
      }
  }

  // Send the request
  xhttp.open("POST", "picture_gallery_change.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function searchGallery(searchText) {
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          document.querySelector(".galleries_list").innerHTML = this.responseText;
      }
  };
  var data = "search_text=" + encodeURIComponent(searchText);
  xhttp.open("POST", "pictures_gallery_search.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

function createNewGallery(){
  const inputElement = document.querySelector(".modal_change_gallery input");
  const newGalleryName = inputElement.value.trim();

  if (checkIfGalleryExist(newGalleryName)) {
    ShowMessage("Gallery already exists!");
    return;
  }

  const xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4) {
      if (this.status == 200) {
        ShowMessage("Gallery created successfully!");
        inputElement.value = "";
        reloadGalleries();
      } else {
        ShowMessage("Failed to create gallery. Please try again.");
      }
    }
  };

  const data = "gallery_name=" + encodeURIComponent(newGalleryName);
  xhttp.open("POST", "gallery_create.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}



function reloadGalleries() {
  
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          document.querySelector(".galleries_list").innerHTML ="";
          document.querySelector(".galleries_list").innerHTML = this.responseText;
      }
  };
  xhttp.open("GET", "galleries_list.php", true);
  xhttp.send();
}


function checkIfGalleryExist(galleryName) {
  if (!galleryName) return false;

  const galleryList = document.querySelector(".galleries_list"); // adjust selector as needed
  if (!galleryList) return false;

  const buttons = galleryList.querySelectorAll("button");
  for (let button of buttons) {
    if (button.textContent.trim() === galleryName.trim()) {
      return true;
    }
  }
  return false;
}


function removeImageFromGallery(imageId) {
  var xhttp = new XMLHttpRequest();
   xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
          document.querySelector(".modal_change_gallery").close(); //modal_change_gallery
          ShowMessage("Image has been removed from gallery successfully!");
          document.querySelector(".picture_modpacks button[name='change_gallery']").innerHTML = "Add to gallery <i class='fa fa-plus'></i>";
          //replace button with gallery name to no galler
      }
  };
  var data = "image_id=" + imageId;
  xhttp.open("POST", "picture_remove_from_gallery.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}

document.querySelector("button[name='add_comment']").addEventListener("click", function() {
  const comment_input = document.querySelector(".new_comment input");
  const comment_text = getCommentText(comment_input);
  if (comment_text === null) return;
  if (AddComment(sessionStorage.getItem("picture_id"), comment_text)) {
    comment_input.value = "";
  }
});

function go_back(){
  window.history.back();
}


function checkIfGalleryExist(galleryName) {
  if (!galleryName) return false;
   var xhttp = new XMLHttpRequest();
   xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
        const response = json.parse(this.responseText);
        if (response.exists) {
          ShowMessage("Gallery already exists!");
          return true;
        } else {
          return false;
        }
      }
   }
   var data = "galler_name=" + galleryName;
  xhttp.open("POST", "picture_check_gallery_exists.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data);
}