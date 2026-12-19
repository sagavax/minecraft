<?php
    include("includes/dbconnect.php");
    include("includes/functions.php");

    if (!isset($_POST['gallery_id'])) {
        http_response_code(400);
        die("Missing gallery_id");
    }

    $gallery_id = (int)$_POST['gallery_id'];

    $stmt = mysqli_prepare($link, "SELECT b.picture_id, b.picture_title, b.picture_description, b.picture_path
                                   FROM pictures_gallery_images a
                                   JOIN pictures b ON b.picture_id = a.picture_id
                                   WHERE a.gallery_id = ?");
    mysqli_stmt_bind_param($stmt, "i", $gallery_id);
    if (!mysqli_stmt_execute($stmt)) {
        http_response_code(500);
        die(mysqli_error($link));
    }
    $result = mysqli_stmt_get_result($stmt);

    while($row = mysqli_fetch_array($result)){
        $picture_id = (int)$row['picture_id'];
        $picture_title = htmlspecialchars($row['picture_title'] ?? '', ENT_QUOTES, 'UTF-8');
        $picture_description = htmlspecialchars($row['picture_description'] ?? '', ENT_QUOTES, 'UTF-8');
        $picture_path = htmlspecialchars($row['picture_path'], ENT_QUOTES, 'UTF-8');

        echo "<div class='gallery_item' id='$picture_id'><img src='$picture_path' alt='$picture_title'><div class='gallery_item_description'>$picture_description</div></div>";
    }
    mysqli_stmt_close($stmt);
