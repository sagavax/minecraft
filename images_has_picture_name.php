<?php

    include("includes/dbconnect.php");
    include("includes/functions.php");

    header("Content-Type: application/json; charset=utf-8");

    $image_id = (int)$_GET["image_id"];

    $check_image_has_title = "SELECT picture_title from pictures WHERE picture_id=$image_id";
    $result = mysqli_query($link, $check_image_has_title) or die(mysqli_error($link));
    $row = mysqli_fetch_array($result);

    echo json_encode(["has_title" => $row && trim($row['picture_title'] ?? '') !== ""]);
