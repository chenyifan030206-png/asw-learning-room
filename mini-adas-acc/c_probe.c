/* D24 真实C工具链预检，不是ACC控制器。 */
#include <stdio.h>

int main(void) {
    double ego_mps = 25.0;
    double lead_mps = 20.0;
    double relative_mps = lead_mps - ego_mps;
    printf("relative_mps=%.1f\n", relative_mps);
    /* 独立手算预期-5.0，返回进程退出码。 */
    return relative_mps == -5.0 ? 0 : 1;
}
