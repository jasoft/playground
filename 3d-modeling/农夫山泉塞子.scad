// --- 核心参数设置 (已根据你的测量填好) ---

// 1. 瓶盖孔直径 (mm)
hole_diameter = 20;

// 2. 水管直径 (mm)
tube_diameter = 9.4;

// --- 打印设置 (可根据需要微调) ---

// 3. 是否需要开口？
// false = 完整的圆 (密封最好，需要拔管子安装)
// true  = C型开口 (不用拔管子，侧面卡进去)
add_slit = false; 

// 4. 材料类型调整
// 如果你用硬材料(PLA/PETG)，保持 true，我会留 0.2mm 缝隙防止太紧塞不进。
// 如果你用软材料(TPU)，改成 false，我会做成零间隙，靠弹性密封。
is_hard_material = true; 

// --- 以下是自动生成逻辑，无需修改 ---

$fn = 100; // 圆滑度

// 计算实际打印尺寸 (包含公差)
// 硬材料：外径减小0.2，内径增大0.2
// 软材料：外径增大0.2(过盈配合)，内径保持
actual_plug_d = is_hard_material ? hole_diameter - 0.2 : hole_diameter + 0.3;
actual_tube_d = is_hard_material ? tube_diameter + 0.3 : tube_diameter;

plug_height = 8;     // 塞入深度
flange_height = 1.5; // 帽檐厚度
flange_width = 4;    // 帽檐宽度

difference() {
    union() {
        // 1. 顶部帽檐 (防止掉落)
        translate([0,0,plug_height])
        cylinder(h=flange_height, r=(hole_diameter/2) + flange_width);
        
        // 2. 塞子主体 (带微小锥度，方便插入)
        cylinder(h=plug_height, 
                 r1=(actual_plug_d/2) - 0.3, // 底部略细，导向作用
                 r2=(actual_plug_d/2));      // 顶部贴合
    }

    // 3. 中间的管子孔
    translate([0,0,-1])
    cylinder(h=plug_height + flange_height + 2, r=actual_tube_d/2);
    
    // 4. (可选) 侧面开口 - 方便免拆管安装
    if (add_slit) {
        rotate([0,0,-15]) // 稍微旋转一下角度看起来更自然
        translate([0, -actual_tube_d/2, -1])
        cube([hole_diameter + 10, actual_tube_d, plug_height + flange_height + 2]);
    }
}
