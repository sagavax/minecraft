<?php

    include "includes/dbconnect.php";
    include "includes/functions.php";

    header("Content-Type: application/json; charset=utf-8");

    if (!isset($_POST["image_id"], $_POST["image_name"])) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Missing parameters"]);
        exit;
    }

    $image_id = (int)$_POST["image_id"];
    $image_name = trim($_POST["image_name"]);

    if ($image_id <= 0 || $image_name === "") {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Invalid image id or empty name"]);
        exit;
    }

    $stmt = mysqli_prepare($link, "UPDATE pictures SET picture_title=? WHERE picture_id=?");
    mysqli_stmt_bind_param($stmt, "si", $image_name, $image_id);

    if (!mysqli_stmt_execute($stmt)) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => mysqli_error($link)]);
        exit;
    }
    mysqli_stmt_close($stmt);

    echo json_encode(["success" => true, "message" => "Image name has been changed to: " . $image_name]);
