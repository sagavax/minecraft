<?php

    include "includes/dbconnect.php";
    include "includes/functions.php";

    $video_id = (int)($_GET['video_id'] ?? 0);

     $video_comments = "SELECT * from video_comments where video_id=$video_id";
                
    $result_comments = mysqli_query($link, $video_comments);
    while ($row_comments = mysqli_fetch_array($result_comments)) {
        $comm_id = $row_comments['comm_id'];
        $comment_text = $row_comments['video_comment'];
        $comment_date = $row_comments['comment_date'];

        $comment_text = preg_replace("~[[:alpha:]]+://[^<>[:space:]]+[[:alnum:]/]~", "<a target='_blank' href=\"\\0\">\\0</a>", $comment_text);
    
        echo "<div class='comment' data-id=$comm_id>";
        echo "<div class='comment_text'>$comment_text</div>";
        echo "<div class='comment_footer'><button type='button' class='button small_button'><i class='fa fa-times'></i></button></div>";
        echo "</div>";

    }