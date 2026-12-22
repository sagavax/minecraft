  //console.log(sessionStorage.getItem('video_id'));
  var urlParams = new URLSearchParams(window.location.search);
  var videoId = urlParams.get('video_id');
  sessionStorage.setItem("video_id",videoId);
  var video_name_wrap = document.querySelector(".video_details_name_wrap");  
  var video_tags_list = document.querySelector(".video_tags_list");
  var video_comments = document.querySelector(".video_comments");
  var modal_add_new_tags_closeButton = document.querySelector(".modal_new_tags .inner_layer button");
  const modal_new_video_tags = document.querySelector(".modal_new_tags");
  const video_tag_list = document.querySelector(".video_tags_list");
       

  video_tag_list.addEventListener('click', function(event) {
    if(event.target.tagName.toLowerCase()=="i"){
      videoId = sessionStorage.getItem("video_id");
      event.target.remove();
      remove_tag_from_video(event.target.parentElement.getAttribute('tag-id'), videoId);
      
    }  
  });    

  video_name_wrap.addEventListener("click", (ev) => {
    if (ev.target.getAttribute('name') === "edit_title") {
        document.querySelector(".video_details_name").contentEditable = "true";
        //hide edit button
        document.querySelector("button[name='edit_title']").style.display = "none";
        //show 
        document.querySelector("button[name='save_chnages']").style.display = "block";

        console.log("editable content is true...");
    } else if (ev.target.getAttribute('name') === "save_chnages") {
      console.log("save changes");   
        if (document.querySelector(".video_details_name").innerText === "") {
            alert("Cannot be empty!!!");
        } else {
            const video_title = document.querySelector(".video_details_name").innerText;
            console.log(video_title);
            // Assuming updateVideoTitle is defined elsewhere
            updateVideoTitle(video_title);
            document.querySelector(".video_details_name").contentEditable = "false";
            document.querySelector(".video_details_name").removeAttribute("contentEditable");
            
            //hide edit button
            document.querySelector("button[name='edit_title']").style.display = "block";
            //show save changes 
            document.querySelector("button[name='save_chnages']").style.display = "none";
            
            //alert("Video title has been changed");
            console.log("save changes");
        }
    }
});
        
      document.querySelector(".new_comment").addEventListener("click",function(event){
          if(event.target.tagName==="BUTTON"){
            if(document.querySelector(".new_comment input").value===""){
              alert("Cannot be empty!!!");
              return;
            }
              //alert("add comment");
              addComment();
          }
      })

      video_tags_list.addEventListener("click",function(event){
        if(event.target.tagName==="BUTTON"){
          if(event.target.name==="add_new_tag"){
            document.querySelector(".modal_new_tags").showModal();
          }
        } 
      })

      modal_new_video_tags.addEventListener("click", function(event){
        if(event.target.tagName==="BUTTON"){
          console.log(event.target.name);
          if(event.target.name==="add_new_tag"){
            var  tagId = event.target.getAttribute("tag-id");
            var videoId = sessionStorage.getItem("video_id");
             console.log(tagId,videoId);
            savetoVideoTagList(tagId, videoId);
            //remove from the list to avoid confusion
            document.querySelector(".modal_new_tags .tags_list").removeChild(event.target);
          } if(event.target.name==="letter"){
            var letterButton = event.target.innerText;
            sortVideosTagsByLetters(letterButton);
          }
        }
      })
        

      modal_add_new_tags_closeButton.addEventListener("click",function(){
        document.querySelector(".modal_new_tags").close();
      })
      

      video_comments.addEventListener("click", function(event){
        const comment_text = event.target.closest(".comment_text");
        if(comment_text && comment_text.contentEditable !== "true"){
          comment_text.dataset.original = comment_text.innerText;
          comment_text.dataset.originalHtml = comment_text.innerHTML;
          comment_text.contentEditable = "true";
          comment_text.focus();
          comment_text.style.backgroundColor = "#2C2A20";
        }
        if(event.target.tagName==="BUTTON" || event.target.tagName==="I"){
                  //alert("remove");    
                  console.log("remove...");
                  const buttonId = event.target.closest(".comment").getAttribute("data-id"); 
                  console.log(buttonId);  
                  removeComment(buttonId);

            }
      })

      // Enter ukonci editaciu -> focusout nizsie komentar ulozi (Shift+Enter = novy riadok)
      // Escape vrati povodny text -> focusout nic neulozi, lebo text je nezmeneny
      video_comments.addEventListener("keydown", function(event){
        const comment_text = event.target.closest(".comment_text");
        if(!comment_text || comment_text.contentEditable !== "true") return;

        if(event.key === "Enter" && !event.shiftKey){
          event.preventDefault();
          comment_text.blur();
        } else if(event.key === "Escape"){
          event.preventDefault();
          comment_text.innerHTML = comment_text.dataset.originalHtml;
          comment_text.blur();
          show_comments_info_message("comment edit canceled...");
        }
      })

      // ulozenie komentara po opusteni editacie (focusout prebublava, blur nie)
      video_comments.addEventListener("focusout", function(event){
        const comment_text = event.target.closest(".comment_text");
        if(!comment_text || comment_text.contentEditable !== "true") return;

        comment_text.contentEditable = "false";
        comment_text.style.backgroundColor = "";

        const new_text = comment_text.innerText.trim();
        const original = comment_text.dataset.original;

        if(new_text === ""){
          comment_text.innerHTML = comment_text.dataset.originalHtml;
          show_comments_info_message("comment cannot be empty...");
          return;
        }
        if(new_text === original.trim()) return;

        const comm_id = comment_text.closest(".comment").getAttribute("data-id");
        update_comment(comm_id, new_text);
      })

              
          function listenForDoubleClick(element) {
            element.contentEditable = true;
            setTimeout(function() {
              if (document.activeElement !== element) {
                element.contentEditable = false;
              }
            }, 300);
          }

      
      async function addComment() {
            const videoId = sessionStorage.getItem("video_id");
            const commentText = document.querySelector('#video_comment').value;
            const data = `comment=${encodeURIComponent(commentText)}&video_id=${videoId}`;

            try {
              // Send the comment to the server
              const response = await fetch("video_comment_create.php", {
                method: "POST",
                headers: {
                  "Content-Type": "application/x-www-form-urlencoded"
                },
                body: data
              });

              if (response.ok) {
                // Assuming fetchMaxCommentId is an async function that fetches the max comment ID
                const commentId = await fetchMaxCommentId();
                const commentContainer = document.getElementById('comments');

                const commentElement = document.createElement('div');
                commentElement.classList.add('comment');
                commentElement.dataset.id = commentId;
                //crate div container containing text
                textElementwrap = document.createElement("div");
                //assigning class comment_text
                textElementwrap.classList.add('comment_text');
                //appends to .comment div
                commentElement.appendChild(textElementwrap);
                //assign the text
                textElementwrap.textContent = commentText;
                //create div that wraps footer
                footerElement = document.createElement("div");
                //assigns the class comment_footer
                footerElement.classList.add('comment_footer');
                //appends to maina comment
                commentElement.appendChild(footerElement);
                //create a button
                const deleteButton = document.createElement('button');
                deleteButton.classList.add('button', 'small_button');
                deleteButton.innerHTML = "<i class='fa fa-times'></i>";

                footerElement.appendChild(deleteButton);
                commentContainer.appendChild(commentElement);
                  
                count_comments()

                // Clear input field after successful comment submission
                document.querySelector('#video_comment').value = '';

                show_comments_info_message("comment added...");
              } else {
                console.error("Failed to post comment:", response.statusText);
              }
            } catch (error) {
              console.error("Error posting comment:", error);
            }
          }

          async function fetchMaxCommentId() {
              const videoId = sessionStorage.getItem('video_id');
              const response = await fetch(`video_get_max_comment_id.php?video_id=${videoId}`);
              const data = await response.json();
              return data; // Assuming the server returns the maximum comment ID
          }


          function reload_comments() {
            var xhttp = new XMLHttpRequest();
            xhttp.onreadystatechange = function() {
            if (this.readyState == 4 && this.status == 200) {
              document.querySelector(".video_comments").innerHTML = this.responseText;
              show_comments_info_message("comments reloaded...");
            }
          };
          const video_id=sessionStorage.getItem('video_id');
          xhttp.open("GET", "video_comments_reload.php?video_id="+video_id, true);
          xhttp.send();
          }

          function count_comments(){
              var xhttp = new XMLHttpRequest();
            xhttp.onreadystatechange = function() {
            if (this.readyState == 4 && this.status == 200) {
              document.getElementById("nr_of_comments").innerHTML = this.responseText;
              //alert(this.responseText);
            }
          };
          var video_id=sessionStorage.getItem('video_id');
          //console.log(video_id);
          //xhttp.open("GET", "count_comments.php?video_id=<?php echo $_GET['video_id'] ?>", true);
          xhttp.open("GET", "count_comments.php?video_id="+video_id, true);
          xhttp.send();
          }
    
          function update_comment(comm_id, content){
            var xhttp = new XMLHttpRequest();
            xhttp.onreadystatechange = function() {
              if (this.readyState == 4) {
                if (this.status == 200) {
                  show_comments_info_message("comment updated...");
                } else {
                  show_comments_info_message("comment update failed...");
                }
              }
            };
            var data = "comm_id="+encodeURIComponent(comm_id)+"&comment="+encodeURIComponent(content);
            xhttp.open("POST", "video_comment_update.php", true);
            xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
            xhttp.send(data);
          }

          function removeComment(commId){
            
            var xhttp = new XMLHttpRequest();
            xhttp.onreadystatechange = function() {
                if (this.readyState == 4 && this.status == 200) {
                  show_comments_info_message("comment removed...");
                  var parent = document.querySelector(".video_comments");
                  var commentToDelete = parent.querySelector('.comment[data-id="' + commId + '"]');
                  
                  // If the comment to delete is found, you can proceed with removing it
                  if (commentToDelete) {
                      commentToDelete.remove(); // This will remove the element from the DOM
                      count_comments()
                  } else {
                      console.log('Comment not found');
                  }
                  //div_delete = querySelectorAll()
                  //reload_comments();
                }
              };
            var data = "comm_id="+commId;
            xhttp.open("POST", "video_comment_remove.php", true);
            xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
            xhttp.send(data);
          }

          function get_max_comment_id(funct1){
          var xhttp = new XMLHttpRequest();
            xhttp.onreadystatechange = function() {
            if (this.readyState == 4 && this.status == 200) {
              //document.getElementById("nr_of_comments").innerHTML = this.responseText;
              var max_comment_id = this.responseText;
              //funct1(max_comment_id);
            }
          };
          //xhttp.open("GET", "count_comments.php?video_id=<?php echo $_GET['video_id'] ?>", true);
          xhttp.open("GET", "get_max_comment_id.php", true);
          xhttp.send();

          
          }

      function updateVideoTitle(video_title) {
      console.log(video_title);
      var xhttp = new XMLHttpRequest();

      // Check the state of the AJAX request
      xhttp.onreadystatechange = function() {
          // Check if the request is complete and was successful
          if (this.readyState == 4 && this.status == 200) {
              // Show a message when the export is successful
              ShowMessage("Videos title has been updated ...");
          }
      };
  
      // Configure the request
      xhttp.open("POST", "video_update_title.php", true);
      xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  
      // You need to define the `data` variable before calling `exportCSV()`
      // For example:
      // var data = "param1=value1&param2=value2";
  
      // Send the request with data (assuming `data` is defined elsewhere)
      videoId = sessionStorage.getItem("video_id");
      const data = "video_title="+video_title+"&video_id="+ videoId;
      xhttp.send(data);
      }

           
function savetoVideoTagList(tagId, videoId){
  var xhttp = new XMLHttpRequest();

  // Check the state of the AJAX request
  xhttp.onreadystatechange = function() {
      // Check if the request is complete and was successful
      if (this.readyState == 4 && this.status == 200) {
          // Show a message when the export is successful
          ShowMessage("Tag has been assigned ...");
      }
  };

  // Configure the request
  xhttp.open("POST", "video_tag_save.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");

  // You need to define the `data` variable before calling `exportCSV()`
  // For example:
   var data = "video_id="+videoId+"&tag_id="+tagId;
   console.log(data);
  // Send the request with data (assuming `data` is defined elsewhere)
  xhttp.send(data);
}

function remove_tag_from_video(tagId,videoId ){
  alert("video id: "+videoId+" tag id: "+tagId);
  //remove_tag_from_video(tagId,videoId);
/*   var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
      if (this.readyState == 4 && this.status == 200) {
        alert("Tag has been removed ...");
      }
    };
  var data = "video_id="+videoId+"&tag_id="+tagId;
  xhttp.open("POST", "video_tag_remove.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
  xhttp.send(data); */
}

function sortVideosTagsByLetters(letterButton){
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
  xhttp.open("POST", "video_tags_sort_by_letters.php", true);
  xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");

  // You need to define the `data` variable before calling `exportCSV()`
  // For example:
  var data = "letter="+letterButton;
  // Send the request with data (assuming `data` is defined elsewhere)
  xhttp.send(data);
}

function go_back(){
  window.history.back();
}

let comments_info_timeout = null;

function show_comments_info_message(text) {
  const info_message = document.querySelector(".comments_info_message");
  if (!info_message) return;

  info_message.innerText = text;
  info_message.classList.add("comments_info_message_active");

  // pri opakovanom volani zrus predchadzajuce skrytie
  clearTimeout(comments_info_timeout);
  comments_info_timeout = setTimeout(() => {
    info_message.classList.remove("comments_info_message_active");
    info_message.innerText = "";
  }, 3000);
}
