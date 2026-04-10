/*
 Navicat Premium Data Transfer

 Source Server         : local
 Source Server Type    : MySQL
 Source Server Version : 80403 (8.4.3)
 Source Host           : localhost:3306
 Source Schema         : my_file_explorer_db

 Target Server Type    : MySQL
 Target Server Version : 80403 (8.4.3)
 File Encoding         : 65001

 Date: 10/04/2026 15:35:31
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for fileitem
-- ----------------------------
DROP TABLE IF EXISTS `fileitem`;
CREATE TABLE `fileitem`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `isFolder` tinyint(1) NOT NULL DEFAULT 1,
  `parentId` int NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `FileItem_parentId_idx`(`parentId` ASC) USING BTREE,
  CONSTRAINT `FileItem_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `fileitem` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 18 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of fileitem
-- ----------------------------
INSERT INTO `fileitem` VALUES (1, 'C: (Local Disk)', 1, NULL, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (2, 'Program Files', 1, 1, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (3, 'Users', 1, 1, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (4, 'Administrator', 1, 3, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (5, 'Documents', 1, 4, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (6, 'Downloads', 1, 4, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (7, 'Pictures', 1, 4, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (8, 'Music', 1, 4, '2026-04-10 01:47:49.889');
INSERT INTO `fileitem` VALUES (9, 'Videos', 1, 4, '2026-04-10 01:47:49.889');

SET FOREIGN_KEY_CHECKS = 1;
